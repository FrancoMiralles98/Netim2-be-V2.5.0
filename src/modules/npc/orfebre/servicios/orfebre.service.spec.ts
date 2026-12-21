import { BadRequestException, ForbiddenException, INestApplication, NotFoundException, ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { IdItem } from 'netim2-shared';
import type { CharacterPersistence, PiedrasInItem, IdItemList, UpgradeLv } from 'netim2-shared';
import { AccessTokenGuard } from '../../../auth/guards/access-token.guard';
import { GENERAL_CHARACTER } from '../../../character/const/general-character.const';
import { CharacterMapper } from '../../../character/mapper/character-mapper';
import { CharacterRepository } from '../../../character/repository/character-repository';
import { ItemModule } from '../../../item/item.module';
import { ItemService } from '../../../item/item.service';
import { RngService } from '../../../shared/services/rng.service';
import { STONE_INSERTION_SUCCESS_CHANCE } from '../config/stone-insertion.config';
import { OrfebreController } from '../controller/orfebre.controller';
import { OrfebreActionsService } from './orfebre-actions.service';
import { OrfebreOrchestratorService } from './orfebre-orchestrator.service';
import { STONE_EXTRACTION_REQUIRED_ITEM_ID } from '../config/stone-extraction.config';
import { STONE_CLEANING_REQUIRED_ITEM_ID } from '../config/stone-cleaning.config';
import { STONE_SLOTS_REROLL_REQUIRED_ITEM_ID } from '../config/stone-slots-reroll.config';
import { MissionProgressService } from '../../../misiones/services/mission-progress.service';
import { MissionRewardDeliveryService } from '../../../misiones/services/mission-reward-delivery.service';
import { stubMissionRewardDelivery } from '../../../misiones/testing/mission-reward-delivery.stub';

describe('Orfebre: piedras identificadas por UUID', () => {
    let module: TestingModule;
    let app: INestApplication;
    let items: ItemService;
    let actions: OrfebreActionsService;
    let orfebre: OrfebreOrchestratorService;
    const rng = { randomNumberInRange: jest.fn(), pickWeightedResult: RngService.prototype.pickWeightedResult };
    const repository = { getCharacterById: jest.fn(), updateCharacterById: jest.fn() };
    const session = { withTransaction: jest.fn(async callback => callback()), endSession: jest.fn() };
    const connection = { startSession: jest.fn(async () => session) };
    const characterId = '507f1f77bcf86cd799439011';
    const insertRequest = { equipmentItemId: 'equipment', stoneItemId: 'stone' };

    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemModule], controllers: [OrfebreController],
            providers: [OrfebreActionsService, OrfebreOrchestratorService, RngService,
                MissionProgressService,
                { provide: MissionRewardDeliveryService, useValue: stubMissionRewardDelivery() },
                { provide: CharacterRepository, useValue: repository },
                { provide: CharacterMapper, useValue: { fromDb: document => document } },
                { provide: getConnectionToken(), useValue: connection }],
        }).overrideProvider(RngService).useValue(rng).overrideGuard(AccessTokenGuard).useValue({ canActivate: context => {
            context.switchToHttp().getRequest().user = { accountId: 'owner' };
            return true;
        } }).compile();
        items = module.get(ItemService);
        actions = module.get(OrfebreActionsService);
        orfebre = module.get(OrfebreOrchestratorService);
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
        await app.init();
    });
    beforeEach(() => {
        jest.clearAllMocks();
        rng.randomNumberInRange.mockReset().mockReturnValue(0);
        repository.updateCharacterById.mockResolvedValue({});
    });
    afterAll(async () => { await app.close(); });
    afterEach(() => jest.restoreAllMocks());

    const stoneId = '11111111-1111-4111-8111-111111111111';
    const otherId = '22222222-2222-4222-8222-222222222222';
    const thirdId = '33333333-3333-4333-8333-333333333333';
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    function embedded(id = stoneId, idItem: IdItemList = IdItem.PIEDRA_DE_IRA, upgradeLv = 3): PiedrasInItem {
        const [base] = items.getItems({ items: [{ idItem, upgradeLv: upgradeLv as UpgradeLv }] });
        if (base.type !== 'utility' || base.type_utility !== 'piedra') throw new Error('Fixture inválido');
        return { id, idItem: Number(idItem), name: base.name, upgradeLv,
            implicitBonus: structuredClone(base.implicitBonus), corruptExplicitBonus: structuredClone(base.implicitBonus) };
    }

    function broken(id = stoneId): PiedrasInItem {
        return { id, idItem: IdItem.PIEDRA_ROTA, name: 'Piedra rota', upgradeLv: 0, implicitBonus: [], corruptExplicitBonus: [] };
    }

    function character(stones: PiedrasInItem[] = []): CharacterPersistence {
        const [equipment, source, extraction, cleaning] = items.getItems({ items: [
            { idItem: IdItem.ESPADA_BARBARA }, { idItem: IdItem.PIEDRA_DE_IRA, upgradeLv: 3 },
            { idItem: STONE_EXTRACTION_REQUIRED_ITEM_ID }, { idItem: STONE_CLEANING_REQUIRED_ITEM_ID },
        ] });
        if (equipment.type !== 'equip' || source.type !== 'utility' || source.type_utility !== 'piedra'
            || extraction.type !== 'utility' || cleaning.type !== 'utility') throw new Error('Fixtures inválidos');
        source.corruptExplicitBonus = structuredClone(source.implicitBonus);
        return { ...structuredClone(GENERAL_CHARACTER), inventario: [
            { ...equipment, id: 'equipment', position: { row: 0, col: 0 }, slot: equipment.maxSlots, piedras: stones },
            { ...source, id: 'stone', position: { row: 0, col: 2 } },
            { ...extraction, id: 'extract-tool', cantidad: 2, position: { row: 0, col: 3 } },
            { ...cleaning, id: 'clean-tool', cantidad: 2, position: { row: 0, col: 4 } },
        ] };
    }

    const extractionRequest = { equipmentItemId: 'equipment', stoneId };
    const cleaningRequest = { equipmentItemId: 'equipment', stoneId };

    const rerollRequest = { equipmentItemId: 'equipment', materialItemId: 'reroll-tool' };
    function rerollCharacter(quantity = 2): CharacterPersistence {
        const input = character();
        const material = items.getItems({ items: [{ idItem: STONE_SLOTS_REROLL_REQUIRED_ITEM_ID }] })[0];
        if (material.type !== 'utility') throw new Error('Consumible de prueba inválido');
        input.inventario.push({ ...material, id: 'reroll-tool', cantidad: quantity, position: { row: 0, col: 5 } });
        return input;
    }

    it.each([[1, 0], [11, 1], [56, 2], [86, 3]])('el reroll usa los pesos para la tirada %i y obtiene %i slots', (roll, slots) => {
        const input = rerollCharacter();
        const before = structuredClone(input);
        rng.randomNumberInRange.mockReturnValue(roll);
        const result = actions.rerollStoneSlots(input, rerollRequest);
        expect(result.response.item.slot).toBe(slots);
        expect(result.response.event).toEqual({ type: 'stone_slots_rerolled', equipmentItemId: 'equipment', previousSlots: 3, slots });
        expect(result.response.updatedItems).toEqual([{ id: 'reroll-tool', cantidad: 1 }]);
        expect(rng.randomNumberInRange).toHaveBeenCalledWith(1, 100);
        expect(items.getUpdatedInventoryItem(result.response.item)).toMatchObject({ slot: slots });
        expect(input).toEqual(before);
    });

    it('el reroll excluye cantidades que superan maxSlots en lugar de recortar el resultado', () => {
        const input = rerollCharacter();
        const equipment = input.inventario[0];
        if (equipment.type !== 'equip') throw new Error('Equipo inválido');
        equipment.slot = 1;
        const hydrate = items.getUpdatedEquipmentItem.bind(items);
        jest.spyOn(items, 'getUpdatedEquipmentItem').mockImplementation(item => ({ ...hydrate(item), maxSlots: 1 }));
        rng.randomNumberInRange.mockReturnValue(55);
        expect(actions.rerollStoneSlots(input, rerollRequest).response.item.slot).toBe(1);
        expect(rng.randomNumberInRange).toHaveBeenCalledWith(1, 55);
    });

    it.each([false, true])('el reroll rechaza piedras engarzadas, incluidas rotas: %s', isBroken => {
        const input = rerollCharacter();
        const equipment = input.inventario[0];
        if (equipment.type !== 'equip') throw new Error('Equipo inválido');
        equipment.piedras = [isBroken ? broken() : embedded()];
        const before = structuredClone(input);
        expect(() => actions.rerollStoneSlots(input, rerollRequest)).toThrow('quitar todas las piedras');
        expect(rng.randomNumberInRange).not.toHaveBeenCalled();
        expect(input).toEqual(before);
    });

    it('el reroll rechaza equipos sin maxSlots y material ausente, incorrecto o sin cantidad', () => {
        const input = rerollCharacter();
        const noSlots = items.getItems({ items: [{ idItem: IdItem.ESCUDO_DE_BATALLA }] })[0];
        input.inventario[0] = { ...noSlots, id: 'equipment', position: { row: 0, col: 0 } };
        expect(() => actions.rerollStoneSlots(input, rerollRequest)).toThrow('no admite slots');
        const source = rerollCharacter();
        const before = structuredClone(source);
        for (const materialItemId of ['missing', 'equipment', 'stone', 'extract-tool']) {
            expect(() => actions.rerollStoneSlots(source, { ...rerollRequest, materialItemId })).toThrow('material seleccionado');
        }
        expect(() => actions.rerollStoneSlots(rerollCharacter(0), rerollRequest)).toThrow('material seleccionado');
        expect(() => actions.rerollStoneSlots(source, { ...rerollRequest, equipmentItemId: 'stone' })).toThrow('debe ser equipo');
        expect(rng.randomNumberInRange).not.toHaveBeenCalled();
        expect(source).toEqual(before);
    });

    it('la ruta del reroll guarda equipo y consumo de la última unidad juntos', async () => {
        const input = rerollCharacter(1);
        repository.getCharacterById.mockResolvedValue({ ...input, user_owner: 'owner' });
        rng.randomNumberInRange.mockReturnValue(56);
        const response = await request(app.getHttpServer()).post(`/npc/orfebre/characters/${characterId}/slots/reroll`)
            .send(rerollRequest).expect(200);
        expect(response.body.data.item.slot).toBe(2);
        expect(response.body.data.updatedItems).toEqual([{ id: 'reroll-tool' }]);
        const persisted = repository.updateCharacterById.mock.calls[0][1].inventario;
        expect(persisted.some(item => item.id === 'reroll-tool')).toBe(false);
        expect(persisted.find(item => item.id === 'equipment')).toEqual(response.body.data.item);
        expect(repository.updateCharacterById).toHaveBeenCalledWith(characterId, { inventario: persisted }, session);
    });

    it('la ruta del reroll valida los DTO y la propiedad sin guardar ante errores', async () => {
        const route = `/npc/orfebre/characters/${characterId}/slots/reroll`;
        for (const body of [{ equipmentItemId: 'equipment' }, { ...rerollRequest, materialItemId: ' ' }]) {
            await request(app.getHttpServer()).post(route).send(body).expect(400);
        }
        expect(connection.startSession).not.toHaveBeenCalled();
        repository.getCharacterById.mockResolvedValue({ ...rerollCharacter(), user_owner: 'other' });
        await request(app.getHttpServer()).post(route).send(rerollRequest).expect(403);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
        expect(rng.randomNumberInRange).not.toHaveBeenCalled();
    });

    it.each([0, STONE_INSERTION_SUCCESS_CHANCE])('la inserción genera un UUID único al tirar %i', roll => {
        rng.randomNumberInRange.mockReturnValue(roll);
        const input = character();
        const before = structuredClone(input);
        const result = actions.insertStone(input, insertRequest);
        const stone = result.response.item.piedras[0];
        expect(stone.id).toMatch(uuidPattern);
        expect(stone.id).not.toBe('stone');
        expect(result.response.updatedItems).toEqual([{ id: 'stone' }]);
        expect(result.response.event.insertedStone).toEqual(stone);
        expect(result.response.event.type).toBe(roll === 0 ? 'stone_inserted' : 'stone_insert_failed');
        if (roll !== 0) expect(stone).toMatchObject({ idItem: IdItem.PIEDRA_ROTA, upgradeLv: 0, implicitBonus: [], corruptExplicitBonus: [] });
        expect(input).toEqual(before);
    });

    it('distintos intentos fallidos generan piedras rotas con IDs diferentes', () => {
        rng.randomNumberInRange.mockReturnValue(99);
        const input = character();
        const extra = { ...structuredClone(input.inventario[1]), id: 'stone-second' };
        const first = actions.insertStone(input, insertRequest);
        const second = actions.insertStone({ ...input, inventario: [...first.changes.inventario, extra] },
            { equipmentItemId: 'equipment', stoneItemId: 'stone-second' });
        expect(new Set(second.response.item.piedras.map(stone => stone.id)).size).toBe(2);
        expect(second.response.item.piedras[0].id).toBe(first.response.item.piedras[0].id);
    });

    it('la inserción no repite un idItem aunque el UUID o el upgrade sean distintos', () => {
        const input = character([embedded(otherId, IdItem.PIEDRA_DE_IRA, 1)]);
        expect(() => actions.insertStone(input, insertRequest)).toThrow(BadRequestException);
        expect(rng.randomNumberInRange).not.toHaveBeenCalled();
    });

    it('extrae la piedra elegida por UUID conservando otra del mismo catálogo', () => {
        const chosen = embedded(stoneId);
        const untouched = embedded(otherId, IdItem.PIEDRA_DE_IRA, 1);
        const input = character([untouched, chosen]);
        const before = structuredClone(input);
        const result = actions.extractStone(input, extractionRequest);
        expect(result.response.item.piedras).toEqual([untouched]);
        expect(result.response.newItems).toHaveLength(1);
        expect(result.response.newItems[0]).toMatchObject({ idItem: IdItem.PIEDRA_DE_IRA, upgradeLv: 3,
            implicitBonus: chosen.implicitBonus, corruptExplicitBonus: chosen.corruptExplicitBonus, cantidad: 1 });
        expect(result.response.newItems[0].id).not.toBe(stoneId);
        expect(result.response.updatedItems).toEqual([{ id: 'extract-tool', cantidad: 1 }]);
        expect(result.response.event).toEqual({ type: 'stone_extracted', equipmentItemId: 'equipment', stoneId,
            slotIndex: 1, extractedStone: chosen });
        expect(input).toEqual(before);
        expect(rng.randomNumberInRange).toHaveBeenCalledTimes(1);
    });

    it('el fallo de extracción conserva UUID y slot, convierte a +0 sin bonus y consume un ítem', () => {
        rng.randomNumberInRange.mockReturnValue(STONE_INSERTION_SUCCESS_CHANCE);
        const chosen = embedded(stoneId);
        const untouched = embedded(otherId, IdItem.PIEDRA_DE_IRA, 1);
        const input = character([untouched, chosen]);
        const before = structuredClone(input);
        const result = actions.extractStone(input, extractionRequest);
        expect(result.response.item.piedras).toEqual([untouched, broken(stoneId)]);
        expect(result.response.newItems).toEqual([]);
        expect(result.changes.inventario).toHaveLength(input.inventario.length);
        expect(result.response.updatedItems).toEqual([{ id: 'extract-tool', cantidad: 1 }]);
        expect(result.response.event).toEqual({ type: 'stone_extraction_failed', equipmentItemId: 'equipment', stoneId,
            slotIndex: 1, originalStone: chosen, brokenStone: broken(stoneId) });
        expect(input).toEqual(before);
    });

    it('la limpieza elimina solo la piedra rota elegida por UUID', () => {
        const valid = embedded(thirdId);
        const input = character([broken(otherId), valid, broken(stoneId)]);
        const before = structuredClone(input);
        const result = actions.cleanStones(input, cleaningRequest);
        expect(result.response.item.piedras).toEqual([broken(otherId), valid]);
        expect(result.response.updatedItems).toEqual([{ id: 'clean-tool', cantidad: 1 }]);
        expect(result.response.event).toEqual({ type: 'broken_stones_cleaned', equipmentItemId: 'equipment', stoneId, slotIndex: 2 });
        expect(input).toEqual(before);
        expect(rng.randomNumberInRange).not.toHaveBeenCalled();
    });

    it('la limpieza no elimina una piedra válida aunque haya otras rotas', () => {
        const input = character([embedded(stoneId), broken(otherId)]);
        const before = structuredClone(input);
        expect(() => actions.cleanStones(input, cleaningRequest)).toThrow(BadRequestException);
        expect(input).toEqual(before);
    });

    it.each(['extract', 'clean'] as const)('%s rechaza un UUID que pertenece a otro equipo', action => {
        const input = character([broken(otherId)]);
        const before = structuredClone(input);
        expect(() => action === 'extract' ? actions.extractStone(input, extractionRequest) : actions.cleanStones(input, cleaningRequest))
            .toThrow(NotFoundException);
        expect(input).toEqual(before);
        expect(rng.randomNumberInRange).not.toHaveBeenCalled();
    });

    it.each(['extract', 'clean'] as const)('%s consume la última unidad del ítem requerido', action => {
        const input = character([action === 'extract' ? embedded() : broken()]);
        const toolId = action === 'extract' ? 'extract-tool' : 'clean-tool';
        const tool = input.inventario.find(item => item.id === toolId);
        if (tool?.type !== 'utility') throw new Error('Fixture inválido');
        tool.cantidad = 1;
        const result = action === 'extract' ? actions.extractStone(input, extractionRequest) : actions.cleanStones(input, cleaningRequest);
        expect(result.response.updatedItems).toContainEqual({ id: toolId });
        expect(result.changes.inventario.some(item => item.id === toolId)).toBe(false);
    });

    it.each(['extract', 'clean'] as const)('%s exige su consumible sin tirar ni modificar datos', action => {
        const input = character([action === 'extract' ? embedded() : broken()]);
        const required = action === 'extract' ? STONE_EXTRACTION_REQUIRED_ITEM_ID : STONE_CLEANING_REQUIRED_ITEM_ID;
        input.inventario = input.inventario.filter(item => item.idItem !== required);
        const before = structuredClone(input);
        expect(() => action === 'extract' ? actions.extractStone(input, extractionRequest) : actions.cleanStones(input, cleaningRequest))
            .toThrow(BadRequestException);
        expect(input).toEqual(before);
        expect(rng.randomNumberInRange).not.toHaveBeenCalled();
    });

    function fillInventory(input: CharacterPersistence): void {
        const occupied = new Set<string>();
        for (const item of input.inventario) {
            for (let row = item.position.row; row < item.position.row + item.size.rows; row++) {
                for (let col = item.position.col; col < item.position.col + item.size.cols; col++) occupied.add(`${row},${col}`);
            }
        }
        const [filler] = items.getItems({ items: [{ idItem: IdItem.POCION_ROJA_P }] });
        for (let row = 0; row < 6; row++) for (let col = 0; col < 19; col++) {
            if (!occupied.has(`${row},${col}`)) input.inventario.push({ ...structuredClone(filler), id: `filler-${row}-${col}`, position: { row, col } });
        }
    }

    it('sin espacio la extracción se rechaza antes de tirar o gastar el consumible', () => {
        const input = character([embedded()]);
        fillInventory(input);
        const before = structuredClone(input);
        expect(() => actions.extractStone(input, extractionRequest)).toThrow(BadRequestException);
        expect(input).toEqual(before);
        expect(rng.randomNumberInRange).not.toHaveBeenCalled();
    });

    it('el último consumible libera espacio para recuperar la piedra', () => {
        const input = character([embedded()]);
        const tool = input.inventario.find(item => item.id === 'extract-tool');
        if (tool?.type !== 'utility') throw new Error('Fixture inválido');
        tool.cantidad = 1;
        fillInventory(input);
        const result = actions.extractStone(input, extractionRequest);
        expect(result.response.newItems[0].position).toEqual(tool.position);
    });

    it('hidrata piedras antiguas con UUID estables y el mismo UUID permite extraerlas', () => {
        const input = character([embedded()]);
        const equipment = input.inventario[0];
        if (equipment.type !== 'equip') throw new Error('Fixture inválido');
        delete (equipment.piedras[0] as Partial<PiedrasInItem>).id;
        const before = structuredClone(input);
        const first = items.getUpdatedEquipmentItem(equipment);
        const second = items.getUpdatedEquipmentItem(equipment);
        expect(first.piedras[0].id).toMatch(uuidPattern);
        expect(first.piedras[0].id).toBe(second.piedras[0].id);
        expect(items.getUpdatedEquipmentItem(first).piedras[0].id).toBe(first.piedras[0].id);
        const result = actions.extractStone(input, { equipmentItemId: 'equipment', stoneId: first.piedras[0].id });
        expect(result.response.event.stoneId).toBe(first.piedras[0].id);
        expect(input).toEqual(before);
    });

    it('normaliza IDs duplicados y conserva los UUID válidos de las otras piedras', () => {
        const input = character([broken(stoneId), broken(stoneId), embedded(thirdId)]);
        const saved = input.inventario[0];
        if (saved.type !== 'equip') throw new Error('Fixture inválido');
        const hydrated = items.getUpdatedEquipmentItem(saved);
        expect(hydrated.piedras[0].id).toBe(stoneId);
        expect(hydrated.piedras[2].id).toBe(thirdId);
        expect(new Set(hydrated.piedras.map(stone => stone.id)).size).toBe(3);
    });

    it.each(['extract', 'clean'] as const)('la ruta %s valida los UUID y rechaza el contrato legacy', async action => {
        for (const body of [{ equipmentItemId: 'equipment' }, { equipmentItemId: 'equipment', stoneId: '1501' },
            { equipmentItemId: 'equipment', stoneIdItem: IdItem.PIEDRA_DE_IRA }]) {
            await request(app.getHttpServer()).post(`/npc/orfebre/characters/${characterId}/${action}`).send(body).expect(400);
        }
        expect(connection.startSession).not.toHaveBeenCalled();
    });

    it.each(['extract', 'clean'] as const)('la ruta %s guarda los cambios con la misma sesión', async action => {
        repository.getCharacterById.mockResolvedValue({ ...character([action === 'extract' ? embedded() : broken()]), user_owner: 'owner' });
        const response = await request(app.getHttpServer()).post(`/npc/orfebre/characters/${characterId}/${action}`)
            .send({ equipmentItemId: 'equipment', stoneId }).expect(200);
        expect(response.body.data.event.stoneId).toBe(stoneId);
        expect(repository.updateCharacterById).toHaveBeenCalledWith(characterId, { inventario: expect.any(Array) }, session);
        expect(session.endSession).toHaveBeenCalledTimes(1);
    });

    it('persiste el fallo de extracción y devuelve el evento y el UUID de la piedra rota', async () => {
        rng.randomNumberInRange.mockReturnValue(99);
        repository.getCharacterById.mockResolvedValue({ ...character([embedded()]), user_owner: 'owner' });
        const response = await request(app.getHttpServer()).post(`/npc/orfebre/characters/${characterId}/extract`)
            .send(extractionRequest).expect(200);
        expect(response.body.data.event.type).toBe('stone_extraction_failed');
        expect(response.body.data.item.piedras[0]).toEqual(broken(stoneId));
        expect(response.body.data.newItems).toEqual([]);
        expect(repository.updateCharacterById).toHaveBeenCalledTimes(1);
    });

    it.each(['extract', 'clean'] as const)('%s verifica propiedad antes de consumir', async action => {
        repository.getCharacterById.mockResolvedValue({ ...character([broken()]), user_owner: 'other' });
        const result = action === 'extract' ? orfebre.extractStone(characterId, 'owner', extractionRequest)
            : orfebre.cleanStones(characterId, 'owner', cleaningRequest);
        await expect(result).rejects.toThrow(ForbiddenException);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
        expect(rng.randomNumberInRange).not.toHaveBeenCalled();
        expect(session.endSession).toHaveBeenCalledTimes(1);
    });

    it('un error de guardado no muta el documento y libera la sesión', async () => {
        const input = { ...character([embedded()]), user_owner: 'owner' };
        const before = structuredClone(input);
        repository.getCharacterById.mockResolvedValue(input);
        repository.updateCharacterById.mockRejectedValue(new Error('write failed'));
        await expect(orfebre.extractStone(characterId, 'owner', extractionRequest)).rejects.toThrow('write failed');
        expect(input).toEqual(before);
        expect(session.endSession).toHaveBeenCalledTimes(1);
    });
});

