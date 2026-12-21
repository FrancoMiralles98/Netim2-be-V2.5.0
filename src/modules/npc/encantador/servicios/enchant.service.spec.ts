import { MissionRewardDeliveryService } from '../../../misiones/services/mission-reward-delivery.service';
import { stubMissionRewardDelivery } from '../../../misiones/testing/mission-reward-delivery.stub';
import { ForbiddenException, INestApplication, ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { IdItem } from 'netim2-shared';
import type { CharacterPersistence, IdItemList } from 'netim2-shared';
import { AccessTokenGuard } from '../../../auth/guards/access-token.guard';
import { BonusModule } from '../../../bonus/bonus.module';
import { BonusService } from '../../../bonus/bonus.service';
import { BONUS_LIST } from '../../../bonus/const/bonus-list.cons';
import type { BonusInItem } from 'netim2-shared';
import { GenerateBonusService } from '../../../bonus/services/generateBonus/generate-bonus.service';
import { GENERAL_CHARACTER } from '../../../character/const/general-character.const';
import { CharacterMapper } from '../../../character/mapper/character-mapper';
import { CharacterRepository } from '../../../character/repository/character-repository';
import { ItemModule } from '../../../item/item.module';
import { ItemService } from '../../../item/item.service';
import { RANDOM_IMPLICIT_BONUS_CONFIG } from '../../../item/config/equip-implicit-bonus.config';
import { PATTERN_SCALE_CONFIG } from '../../../item/config/scaling/general-pattern-scale.config';
import { EQUIP_RULES } from '../../../item/config/items-rule.const';
import { InventoryItemFactory } from '../../../inventory/factories/inventory-item.factory';
import { BonusSharedService } from '../../../shared/services/bonus-shared.service';
import { RngService } from '../../../shared/services/rng.service';
import { SharedModule } from '../../../shared/shared.module';
import { EnchantController } from '../controller/enchant.controller';
import { EnchantActionsService } from './enchant-actions.service';
import { EnchantOrchestratorService } from './enchant-orchestrator.service';
import { MissionProgressService } from '../../../misiones/services/mission-progress.service';

describe('Encantador', () => {
    let module: TestingModule;
    let app: INestApplication;
    let actions: EnchantActionsService;
    let items: ItemService;
    let bonuses: BonusSharedService;
    const characterId = '507f1f77bcf86cd799439011';
    const repository = { getCharacterById: jest.fn(), updateCharacterById: jest.fn() };
    const session = { withTransaction: jest.fn(async callback => callback()), endSession: jest.fn() };

    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemModule, BonusModule, SharedModule], controllers: [EnchantController],
            providers: [{ provide: MissionRewardDeliveryService, useValue: stubMissionRewardDelivery() }, EnchantActionsService, EnchantOrchestratorService, MissionProgressService,
                { provide: CharacterRepository, useValue: repository },
                { provide: CharacterMapper, useValue: { fromDb: data => data } },
                { provide: getConnectionToken(), useValue: { startSession: async () => session } }],
        }).overrideGuard(AccessTokenGuard).useValue({ canActivate: context => {
            context.switchToHttp().getRequest().user = { accountId: 'owner' }; return true;
        } }).compile();
        actions = module.get(EnchantActionsService);
        items = module.get(ItemService);
        bonuses = module.get(BonusSharedService);
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
        await app.init();
    });
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(module.get(RngService), 'randomNumberInRange').mockImplementation(min => min ?? 1);
        jest.spyOn(module.get(RngService), 'rollChance').mockReturnValue(true);
        repository.updateCharacterById.mockResolvedValue({});
    });
    afterEach(() => jest.restoreAllMocks());
    afterAll(async () => { await app.close(); });

    function character(materialId: IdItemList, lvReq = 15, quantity = 2): CharacterPersistence {
        const [base] = items.getItems({ items: [{ idItem: IdItem.ESPADA }] });
        if (base.type !== 'equip') throw new Error('Equipo de prueba inválido');
        const [material] = items.getItems({ items: [{ idItem: materialId }] });
        if (material.type !== 'utility') throw new Error('Material de prueba inválido');
        const stored = InventoryItemFactory.create(material, { row: 0, col: 3 });
        if (stored.type !== 'utility') throw new Error('Material de inventario inválido');
        return { ...structuredClone(GENERAL_CHARACTER), inventario: [
            { ...base, id: 'equipment', position: { row: 0, col: 0 }, lvReq, itemLv: 100, especial: false, legendary: false },
            { ...stored, id: 'material', cantidad: quantity },
        ] };
    }
    function equipment(input: CharacterPersistence) {
        const item = input.inventario[0];
        if (item.type !== 'equip') throw new Error('Equipo de prueba inválido');
        return item;
    }
    function setFour(input: CharacterPersistence) {
        equipment(input).explicitBonus = ['orcos', 'animales', 'misticos', 'demonios'].map(ref =>
            bonuses.transformToBonusInItem(ref as 'orcos', 10, 'random', 'generic'));
    }

    it('bloquea solo el explícito seleccionado y consume primero el stack más pequeño', () => {
        const input = character(IdItem.PERGAMINO_DE_UNION_V1);
        setFour(input);
        equipment(input).randomImplicitBonus = [structuredClone(equipment(input).explicitBonus[0])];
        const small = { ...structuredClone(input.inventario[1]), id: 'small', cantidad: 1 };
        input.inventario.push(small);
        const before = structuredClone(input);
        const result = actions.lockBonus(input, { itemId: 'equipment', bonusRef: 'orcos' });
        expect(result.response.operation).toBe('lock_bonus');
        expect(result.response.item.explicitBonus[0]).toEqual({ ...equipment(input).explicitBonus[0], blocked: true });
        expect(result.response.item.explicitBonus.slice(1)).toEqual(equipment(input).explicitBonus.slice(1));
        expect(result.response.item.randomImplicitBonus).toEqual(equipment(input).randomImplicitBonus);
        expect(result.response.updatedItems).toEqual([{ id: 'small', cantidad: 0 }]);
        expect(input).toEqual(before);
    });

    it('bloquear también normaliza weight, maxWeight y rarity antiguos sin alterar los bonus', () => {
        const input = character(IdItem.PERGAMINO_DE_UNION_V1);
        setFour(input);
        const target = equipment(input);
        target.itemLv = 0; target.weight = 999; target.rarity = 'Ancestral';
        const before = structuredClone(input);
        const expected = module.get(BonusService).getItemWeightRating(target);
        const result = actions.lockBonus(input, { itemId: 'equipment', bonusRef: 'orcos' });
        expect(result.response.item).toMatchObject({ weight: expected.weight, rarity: expected.rarity, maxWeight: 21 });
        expect(input).toEqual(before);
    });

    it.each(['media', 'habilidad'] as const)('bloquea y desbloquea el par completo al seleccionar %s', bonusRef => {
        const input = character(IdItem.PERGAMINO_DE_UNION_V1, 15, 1);
        const pair = [bonuses.transformToBonusInItem('media', 20, 'random'),
            bonuses.transformToBonusInItem('habilidad', -10, 'random')];
        equipment(input).explicitBonus = pair;
        const locked = actions.lockBonus(input, { itemId: 'equipment', bonusRef });
        expect(locked.response.item.explicitBonus).toEqual(pair.map(bonus => ({ ...bonus, blocked: true })));
        expect(locked.response.updatedItems).toEqual([{ id: 'material', cantidad: 0 }]);
        const unlockInput = character(IdItem.PERGAMINO_DE_SEPARACION_V1, 15, 1);
        equipment(unlockInput).explicitBonus = structuredClone(locked.response.item.explicitBonus);
        const before = structuredClone(unlockInput);
        const unlocked = actions.unlockBonus(unlockInput, { itemId: 'equipment', bonusRef });
        expect(unlocked.response.item.explicitBonus).toEqual(pair.map(bonus => ({ ...bonus, blocked: false })));
        expect(unlocked.response.operation).toBe('unlock_bonus');
        expect(unlocked.response.updatedItems).toEqual([{ id: 'material', cantidad: 0 }]);
        expect(unlockInput).toEqual(before);
    });

    it('rechaza un segundo bloqueo sin consumir ni guardar cambios', async () => {
        const input = character(IdItem.PERGAMINO_DE_UNION_V1);
        setFour(input);
        equipment(input).explicitBonus[0].blocked = true;
        const before = structuredClone(input);
        repository.getCharacterById.mockResolvedValue({ ...input, user_owner: 'owner' });
        await request(app.getHttpServer()).post(`/npc/encantador/characters/${characterId}/explicit/lock`)
            .send({ itemId: 'equipment', bonusRef: 'animales' }).expect(400);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
        expect(input).toEqual(before);
    });

    it('cuenta el par bloqueado como un grupo y rechaza bloquear otro bonus o añadir el par a otro bloqueo', () => {
        const input = character(IdItem.PERGAMINO_DE_UNION_V1);
        equipment(input).explicitBonus = [bonuses.transformToBonusInItem('media', 20, 'random'),
            bonuses.transformToBonusInItem('habilidad', -10, 'random'), bonuses.transformToBonusInItem('orcos', 10, 'random')];
        const locked = actions.lockBonus(input, { itemId: 'equipment', bonusRef: 'media' });
        const withLockedPair = { ...input, inventario: locked.changes.inventario };
        expect(() => actions.lockBonus(withLockedPair, { itemId: 'equipment', bonusRef: 'orcos' }))
            .toThrow('Solo puedes bloquear hasta 1');
        equipment(input).explicitBonus[2].blocked = true;
        expect(() => actions.lockBonus(input, { itemId: 'equipment', bonusRef: 'habilidad' }))
            .toThrow('Solo puedes bloquear hasta 1');
    });

    it('permite bloquear otro bonus después de liberar el bloqueo anterior', () => {
        const input = character(IdItem.PERGAMINO_DE_SEPARACION_V1);
        setFour(input);
        equipment(input).explicitBonus[0].blocked = true;
        const unlocked = actions.unlockBonus(input, { itemId: 'equipment', bonusRef: 'orcos' });
        const next = character(IdItem.PERGAMINO_DE_UNION_V1);
        equipment(next).explicitBonus = unlocked.response.item.explicitBonus;
        const result = actions.lockBonus(next, { itemId: 'equipment', bonusRef: 'animales' });
        expect(result.response.item.explicitBonus.filter(bonus => bonus.blocked === true).map(bonus => bonus.bonusRef))
            .toEqual(['animales']);
    });

    it('rechaza estados repetidos, referencias ausentes, pares incompletos y materiales incorrectos', () => {
        const input = character(IdItem.PERGAMINO_DE_UNION_V1);
        setFour(input);
        expect(() => actions.unlockBonus(input, { itemId: 'equipment', bonusRef: 'orcos' })).toThrow('no está bloqueado');
        equipment(input).explicitBonus[0].blocked = true;
        expect(() => actions.lockBonus(input, { itemId: 'equipment', bonusRef: 'orcos' })).toThrow('ya está bloqueado');
        expect(() => actions.unlockBonus(input, { itemId: 'equipment', bonusRef: 'orcos' })).toThrow('material requerido');
        equipment(input).randomImplicitBonus = [bonuses.transformToBonusInItem('STR', 1, 'random')];
        expect(() => actions.lockBonus(input, { itemId: 'equipment', bonusRef: 'STR' })).toThrow('no tiene ese bonus explícito');
        equipment(input).explicitBonus = [bonuses.transformToBonusInItem('media', 20, 'random')];
        const before = structuredClone(input);
        expect(() => actions.lockBonus(input, { itemId: 'equipment', bonusRef: 'media' })).toThrow('incompleto');
        expect(input).toEqual(before);
    });

    it('conserva los explícitos bloqueados al cambiar los demás, incluida su posición', () => {
        const input = character(IdItem.MAGIA_VERDE);
        setFour(input);
        equipment(input).explicitBonus[1].blocked = true;
        const locked = structuredClone(equipment(input).explicitBonus[1]);
        const result = actions.changeExplicitBonuses(input, { itemId: 'equipment' });
        expect(result.response.item.explicitBonus).toHaveLength(4);
        expect(result.response.item.explicitBonus[1]).toEqual(locked);
        expect(result.response.item.explicitBonus.filter(bonus => bonus.bonusRef === locked.bonusRef)).toHaveLength(1);
    });

    it('conserva el par bloqueado y no cobra un cambio si todos los explícitos están bloqueados', () => {
        const input = character(IdItem.MAGIA_VERDE);
        const pair = [bonuses.transformToBonusInItem('media', 20, 'random'),
            bonuses.transformToBonusInItem('habilidad', -10, 'random')].map(bonus => ({ ...bonus, blocked: true }));
        equipment(input).explicitBonus = [...pair, bonuses.transformToBonusInItem('orcos', 10, 'random')];
        const result = actions.changeExplicitBonuses(input, { itemId: 'equipment' });
        expect(result.response.item.explicitBonus.slice(0, 2)).toEqual(pair);
        expect(result.response.item.explicitBonus).toHaveLength(3);
        equipment(input).explicitBonus = pair;
        const before = structuredClone(input);
        expect(() => actions.changeExplicitBonuses(input, { itemId: 'equipment' })).toThrow('Todos los bonus están bloqueados');
        expect(input).toEqual(before);
    });

    it.each([['lock', IdItem.PERGAMINO_DE_UNION_V1, false, true, 'lock_bonus'],
        ['unlock', IdItem.PERGAMINO_DE_SEPARACION_V1, true, false, 'unlock_bonus']] as const)(
        'la ruta %s guarda el estado y el consumo con la respuesta compartida', async (action, material, initial, final, operation) => {
            const input = character(material, 15, 1);
            setFour(input);
            equipment(input).explicitBonus[0].blocked = initial;
            repository.getCharacterById.mockResolvedValue({ ...input, user_owner: 'owner' });
            const response = await request(app.getHttpServer()).post(`/npc/encantador/characters/${characterId}/explicit/${action}`)
                .send({ itemId: 'equipment', bonusRef: 'orcos' }).expect(200);
            expect(response.body.data).toMatchObject({ operation, outcome: 'success', updatedItems: [{ id: 'material', cantidad: 0 }] });
            expect(response.body.data.item.explicitBonus[0].blocked).toBe(final);
            expect(repository.updateCharacterById).toHaveBeenCalledWith(characterId, { inventario: [response.body.data.item] }, session);
        },
    );

    it('valida los DTO y rechaza referencias inexistentes sin guardar ni consumir', async () => {
        const route = `/npc/encantador/characters/${characterId}/explicit/lock`;
        for (const bonusRef of [undefined, '', ' ', 123]) {
            await request(app.getHttpServer()).post(route).send({ itemId: 'equipment', bonusRef }).expect(400);
        }
        expect(repository.getCharacterById).not.toHaveBeenCalled();
        repository.getCharacterById.mockResolvedValue({ ...character(IdItem.PERGAMINO_DE_UNION_V1), user_owner: 'owner' });
        await request(app.getHttpServer()).post(route).send({ itemId: 'equipment', bonusRef: 'no-existe' }).expect(400);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
    });

    it.each([1, 47, EQUIP_RULES.MAX__NORMAL_ITEM_LV])('sortea itemLv %i dentro del rango completo sin depender de lvReq', value => {
        const input = character(IdItem.PINZAS_DEL_TIEMPO, 125);
        equipment(input).itemLv = 150;
        setFour(input);
        const before = structuredClone(input);
        jest.spyOn(module.get(RngService), 'randomNumberInRange').mockReturnValue(value);
        const result = actions.rerollItemLv(input, { itemId: 'equipment', materialItemId: 'material' });
        expect(module.get(RngService).randomNumberInRange).toHaveBeenCalledWith(1, EQUIP_RULES.MAX__NORMAL_ITEM_LV);
        expect(result.response).toMatchObject({ previousItemLv: 150, operation: 'reroll_itemlv', outcome: 'success',
            updatedItems: [{ id: 'material', cantidad: 1 }], item: { itemLv: value, lvReq: 125 } });
        expect(result.response.item.explicitBonus).toEqual(equipment(input).explicitBonus);
        expect(result.response.item.implicitBonus).toEqual(equipment(input).implicitBonus);
        expect(result.response.item.randomImplicitBonus).toEqual(equipment(input).randomImplicitBonus);
        expect(module.get(RngService).rollChance).not.toHaveBeenCalled();
        expect(input).toEqual(before);
    });

    it('permite repetir el itemLv actual y consume exactamente la instancia seleccionada', () => {
        const input = character(IdItem.PINZAS_DEL_TIEMPO, 15, 1);
        input.inventario.push({ ...structuredClone(input.inventario[1]), id: 'other-material' });
        jest.spyOn(module.get(RngService), 'randomNumberInRange').mockReturnValue(equipment(input).itemLv);
        const result = actions.rerollItemLv(input, { itemId: 'equipment', materialItemId: 'other-material' });
        expect(result.response.item.itemLv).toBe(result.response.previousItemLv);
        expect(result.response.updatedItems).toEqual([{ id: 'other-material', cantidad: 0 }]);
        expect(result.changes.inventario.some(item => item.id === 'other-material')).toBe(false);
        expect(result.changes.inventario.find(item => item.id === 'material')).toEqual(input.inventario[1]);
    });

    it('rechaza materiales ausentes, incorrectos, sin cantidad y objetivos inválidos antes de sortear', () => {
        const input = character(IdItem.MAGIA_VERDE);
        const before = structuredClone(input);
        for (const materialItemId of ['missing', 'equipment', 'material']) {
            expect(() => actions.rerollItemLv(input, { itemId: 'equipment', materialItemId })).toThrow('material seleccionado');
        }
        expect(() => actions.rerollItemLv(input, { itemId: 'missing', materialItemId: 'material' })).toThrow('inventario');
        expect(() => actions.rerollItemLv(input, { itemId: 'material', materialItemId: 'material' })).toThrow('debe ser equipo');
        const empty = character(IdItem.PINZAS_DEL_TIEMPO, 1, 0);
        expect(() => actions.rerollItemLv(empty, { itemId: 'equipment', materialItemId: 'material' })).toThrow('material seleccionado');
        expect(module.get(RngService).randomNumberInRange).not.toHaveBeenCalled();
        expect(input).toEqual(before);
    });

    it('la ruta persiste itemLv y consumo y devuelve el valor anterior', async () => {
        const input = character(IdItem.PINZAS_DEL_TIEMPO, 15, 1);
        repository.getCharacterById.mockResolvedValue({ ...input, user_owner: 'owner' });
        const response = await request(app.getHttpServer()).post(`/npc/encantador/characters/${characterId}/itemlv/reroll`)
            .send({ itemId: 'equipment', materialItemId: 'material' }).expect(200);
        expect(response.body.data).toMatchObject({ previousItemLv: 100, item: { itemLv: 1 },
            operation: 'reroll_itemlv', outcome: 'success', updatedItems: [{ id: 'material', cantidad: 0 }] });
        expect(repository.updateCharacterById).toHaveBeenCalledWith(characterId, { inventario: [response.body.data.item] }, session);
    });

    it('valida el DTO de reroll y la propiedad antes de guardar cambios', async () => {
        const route = `/npc/encantador/characters/${characterId}/itemlv/reroll`;
        for (const body of [{ itemId: 'equipment' }, { itemId: 'equipment', materialItemId: ' ' }]) {
            await request(app.getHttpServer()).post(route).send(body).expect(400);
        }
        expect(repository.getCharacterById).not.toHaveBeenCalled();
        repository.getCharacterById.mockResolvedValue({ ...character(IdItem.PINZAS_DEL_TIEMPO), user_owner: 'other' });
        await request(app.getHttpServer()).post(route).send({ itemId: 'equipment', materialItemId: 'material' }).expect(403);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
    });

    it.each([[1, 1], [30, 2], [60, 3]])(
        'cambia implícitos del nivel %i sin repetir anteriores y mantiene el escalado por mejora', (lvReq, quantity) => {
            const input = character(IdItem.ESENCIA_ARCANA, lvReq);
            const item = equipment(input);
            item.upgradeLv = 5;
            item.randomImplicitBonus = items.generateRandomImplicitBonus(lvReq, item.upgradeLv, item.sub_type_equip);
            const before = structuredClone(input);
            const result = actions.changeRandomImplicitBonuses(input, { itemId: 'equipment' });
            const refs = result.response.item.randomImplicitBonus.map(bonus => bonus.bonusRef);
            expect(refs).toHaveLength(quantity);
            expect(new Set(refs).size).toBe(quantity);
            expect(refs.every(ref => !item.randomImplicitBonus.some(bonus => bonus.bonusRef === ref))).toBe(true);
            for (const bonus of result.response.item.randomImplicitBonus) {
                const pattern = RANDOM_IMPLICIT_BONUS_CONFIG.possibleBonus.find(entry => entry.bonusRef === bonus.bonusRef)!
                    .tierValue.find(entry => entry.tier === quantity)!.pattern;
                expect(bonus.bonusValue).toBe(PATTERN_SCALE_CONFIG[pattern][5]);
            }
            expect(result.response).toMatchObject({ operation: 'change_random_implicit', outcome: 'success',
                updatedItems: [{ id: 'material', cantidad: 1 }] });
            expect(result.response.item).toMatchObject({ itemLv: item.itemLv, upgradeLv: 5,
                implicitBonus: item.implicitBonus, explicitBonus: item.explicitBonus, bonus6_7: item.bonus6_7 });
            expect(module.get(RngService).rollChance).not.toHaveBeenCalled();
            expect(input).toEqual(before);
        },
    );

    it('no consume ni guarda cuando faltan implícitos o no hay suficientes candidatos distintos', async () => {
        const input = character(IdItem.ESENCIA_ARCANA, 60);
        expect(() => actions.changeRandomImplicitBonuses(input, { itemId: 'equipment' })).toThrow('no tiene bonus');
        equipment(input).randomImplicitBonus = items.generateRandomImplicitBonus(60, 0, 'arma');
        equipment(input).explicitBonus = RANDOM_IMPLICIT_BONUS_CONFIG.possibleBonus.map(entry =>
            bonuses.transformToBonusInItem(entry.bonusRef, 1, 'random'));
        const before = structuredClone(input);
        repository.getCharacterById.mockResolvedValue({ ...input, user_owner: 'owner' });
        await request(app.getHttpServer()).post(`/npc/encantador/characters/${characterId}/random-implicit/change`)
            .send({ itemId: 'equipment' }).expect(400);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
        expect(input).toEqual(before);
    });

    it('la ruta cambia implícitos y elimina la última Esencia Arcana en la misma escritura', async () => {
        const input = character(IdItem.ESENCIA_ARCANA, 1, 1);
        equipment(input).randomImplicitBonus = items.generateRandomImplicitBonus(1, 0, 'arma');
        repository.getCharacterById.mockResolvedValue({ ...input, user_owner: 'owner' });
        const response = await request(app.getHttpServer()).post(`/npc/encantador/characters/${characterId}/random-implicit/change`)
            .send({ itemId: 'equipment' }).expect(200);
        expect(response.body.data).toMatchObject({ operation: 'change_random_implicit', outcome: 'success',
            updatedItems: [{ id: 'material' }] });
        expect(response.body.data.updatedItems).toEqual([{ id: 'material', cantidad: 0 }]);
        const persisted = repository.updateCharacterById.mock.calls[0][1].inventario;
        expect(persisted).toEqual([response.body.data.item]);
        expect(response.body.data.item.randomImplicitBonus[0].bonusRef).not.toBe(equipment(input).randomImplicitBonus[0].bonusRef);
        expect(repository.updateCharacterById).toHaveBeenCalledWith(characterId, { inventario: persisted }, session);
    });

    it('rechaza el cambio sin material, sobre otro tipo de ítem o sin implícitos', () => {
        const input = character(IdItem.MAGIA_VERDE);
        equipment(input).randomImplicitBonus = items.generateRandomImplicitBonus(15, 0, 'arma');
        const before = structuredClone(input);
        expect(() => actions.changeRandomImplicitBonuses(input, { itemId: 'equipment' })).toThrow('material requerido');
        expect(() => actions.changeRandomImplicitBonuses(input, { itemId: 'material' })).toThrow('debe ser equipo');
        expect(() => actions.changeRandomImplicitBonuses(input, { itemId: 'missing' })).toThrow('inventario');
        expect(input).toEqual(before);
    });

    it.each([[14, IdItem.FUERZA_VERDE], [15, IdItem.FUERZA_VERDE], [16, IdItem.OBJETO_DE_COACCION]])(
        'añade con el material correspondiente al lvReq %i', (lv, material) => {
            const input = character(material as IdItemList, lv);
            equipment(input).weight = 999;
            equipment(input).rarity = 'Ancestral';
            const before = structuredClone(input);
            const result = actions.addExplicitBonus(input, { itemId: 'equipment' });
            expect(result.response.item.explicitBonus).toHaveLength(1);
            expect(result.response.item.weight).toBeCloseTo(0.4);
            expect(result.response.item.rarity).toBe('Magico');
            // weight 0.4 / máximo 21: interpola dentro del tramo mágico 0–25%.
            expect(result.response.item.price).toBe(Math.floor((100 + (0.4 / 21 * 100) / 25 * 200) * (1 + lv / 50)));
            expect(result.changes.inventario.find(item => item.id === 'equipment')).toEqual(result.response.item);
            expect(result.response.outcome).toBe('success');
            expect(module.get(RngService).rollChance).toHaveBeenCalledWith(80);
            expect(result.response.updatedItems).toEqual([{ id: 'material', cantidad: 1 }]);
            expect(input).toEqual(before);
        },
    );

    it('elimina el material cuando consume su última unidad', () => {
        const result = actions.addExplicitBonus(character(IdItem.FUERZA_VERDE, 15, 1), { itemId: 'equipment' });
        expect(result.changes.inventario.some(item => item.id === 'material')).toBe(false);
        expect(result.response.updatedItems[0]).toMatchObject({ id: 'material' });
    });

    it.each(['add_explicit', 'add_fifth'] as const)('%s consume material al fallar sin cambiar el equipo', operation => {
        jest.spyOn(module.get(RngService), 'rollChance').mockReturnValue(false);
        const input = character(operation === 'add_fifth' ? IdItem.BOLA_BENDICION : IdItem.FUERZA_VERDE, 15, 1);
        if (operation === 'add_fifth') setFour(input);
        const before = structuredClone(input);
        const result = operation === 'add_fifth'
            ? actions.addFifthBonus(input, { itemId: 'equipment' })
            : actions.addExplicitBonus(input, { itemId: 'equipment' });
        expect(result.response.outcome).toBe('failed');
        expect(result.response.operation).toBe(operation);
        expect(result.response.item).toEqual(module.get(BonusService).updateItemWeightAndRarity(structuredClone(equipment(before))));
        expect(result.changes.inventario.some(item => item.id === 'material')).toBe(false);
        expect(result.response.updatedItems[0]).toMatchObject({ id: 'material' });
        expect(input).toEqual(before);
    });

    it('el material común no añade el quinto bonus y la bola exige exactamente cuatro', () => {
        const input = character(IdItem.FUERZA_VERDE);
        setFour(input);
        expect(() => actions.addExplicitBonus(input, { itemId: 'equipment' })).toThrow('quinto');
        expect(() => actions.addFifthBonus(character(IdItem.BOLA_BENDICION), { itemId: 'equipment' })).toThrow('cuatro');
        input.inventario[1] = character(IdItem.BOLA_BENDICION).inventario[1];
        const result = actions.addFifthBonus(input, { itemId: 'equipment' });
        expect(result.response.item.explicitBonus).toHaveLength(5);
        expect(result.response.item.explicitBonus.slice(0, 4)).toEqual(equipment(input).explicitBonus);
        expect(() => actions.addFifthBonus({ ...input, inventario: result.changes.inventario }, { itemId: 'equipment' })).toThrow();
    });

    it('permite el par hasta el cuarto espacio, pero lo excluye si solo queda uno', () => {
        jest.spyOn(module.get(RngService), 'randomNumberInRange').mockImplementation((min, _max, decimal) => decimal ? 99.9 : min ?? 1);
        const input = character(IdItem.FUERZA_VERDE);
        equipment(input).especial = true;
        const pair = actions.addExplicitBonus(input, { itemId: 'equipment' });
        expect(pair.response.item.explicitBonus.map(b => b.bonusRef)).toEqual(['media', 'habilidad']);
        equipment(input).explicitBonus = ['orcos', 'animales', 'misticos'].map(ref => bonuses.transformToBonusInItem(ref as 'orcos', 10, 'random'));
        expect(actions.addExplicitBonus(input, { itemId: 'equipment' }).response.item.explicitBonus).toHaveLength(4);
    });

    it('actualiza peso, maxWeight y rareza de referencia al añadir el quinto bonus', () => {
        const input = character(IdItem.BOLA_BENDICION);
        const rolled: BonusInItem[] = (['STR', 'INT', 'DEX', 'VIT', 'veneno'] as const).map(ref => {
            const definition = BONUS_LIST.find(bonus => bonus.bonus_ref_name === ref &&
                bonus.category.type === 'generic' && bonus.category.tier === 3)!;
            return { bonusFullName: definition.full_name, bonusRef: ref, category: definition.category,
                bonusValue: definition.values.max, effects: definition.effects,
                displayFormat: definition.displayFormat, origin: 'random' };
        });
        equipment(input).explicitBonus = rolled.slice(0, 4);
        equipment(input).weight = 12;
        equipment(input).rarity = 'Unico';
        const before = structuredClone(input);
        jest.spyOn(module.get(GenerateBonusService), 'generateBonus').mockReturnValue([rolled[4]]);
        const result = actions.addFifthBonus(input, { itemId: 'equipment' });
        expect(result.response.item).toMatchObject({ weight: 15, maxWeight: 21, rarity: 'Epico' });
        expect(result.changes.inventario.find(item => item.id === 'equipment')).toEqual(result.response.item);
        expect(input).toEqual(before);
    });

    it.each([[15, IdItem.MAGIA_VERDE], [16, IdItem.OBJETO_ENCANTADO]])(
        'cambia todos los explícitos al lvReq %i y conserva la cantidad', (lv, material) => {
            const input = character(material as IdItemList, lv);
            setFour(input);
            const before = structuredClone(input);
            const result = actions.changeExplicitBonuses(input, { itemId: 'equipment' });
            expect(result.response.item.explicitBonus).toHaveLength(4);
            expect(new Set(result.response.item.explicitBonus.map(b => b.bonusRef)).size).toBe(4);
            expect(result.response.item.implicitBonus).toEqual(equipment(input).implicitBonus);
            expect(input).toEqual(before);
        },
    );

    it('añade hasta dos bonus 6/7 y cambia los dos con el material correspondiente', () => {
        const input = character(IdItem.OBJETO_DE_ASCENDENCIA, 15, 3);
        const first = actions.addBonus6_7(input, { itemId: 'equipment' });
        const second = actions.addBonus6_7({ ...input, inventario: first.changes.inventario }, { itemId: 'equipment' });
        const final = { ...input, inventario: second.changes.inventario };
        expect(second.response.item.bonus6_7).toHaveLength(2);
        expect(module.get(RngService).rollChance).toHaveBeenNthCalledWith(1, 80);
        expect(module.get(RngService).rollChance).toHaveBeenNthCalledWith(2, 80);
        expect(() => actions.addBonus6_7(final, { itemId: 'equipment' })).toThrow('máximo');
        final.inventario[1] = character(IdItem.OBJETO_MISTICO).inventario[1];
        jest.spyOn(module.get(RngService), 'rollChance').mockClear().mockReturnValue(false);
        const changed = actions.changeBonuses6_7(final, { itemId: 'equipment' });
        expect(changed.response.item.bonus6_7).toHaveLength(2);
        expect(changed.response.item.explicitBonus).toEqual([]);
        expect(changed.response.outcome).toBe('success');
        expect(module.get(RngService).rollChance).not.toHaveBeenCalled();
    });

    it.each([0, 1])('un fallo al añadir 6/7 con %i bonus previos consume material y conserva el equipo', count => {
        const input = character(IdItem.OBJETO_DE_ASCENDENCIA, 15, 1);
        if (count) equipment(input).bonus6_7 = [bonuses.transformToBonusInItem('hp', 100, 'random', 'bonus6_7')];
        const before = structuredClone(input);
        jest.spyOn(module.get(RngService), 'rollChance').mockReturnValue(false);
        const result = actions.addBonus6_7(input, { itemId: 'equipment' });
        expect(result.response.outcome).toBe('failed');
        expect(result.response.operation).toBe('add_6_7');
        expect(result.response.item).toEqual(module.get(BonusService).updateItemWeightAndRarity(structuredClone(equipment(before))));
        expect(result.changes.inventario.some(item => item.id === 'material')).toBe(false);
        expect(result.response.updatedItems[0]).toMatchObject({ id: 'material' });
        expect(module.get(RngService).rollChance).toHaveBeenCalledWith(80);
        expect(input).toEqual(before);
    });

    it('cambiar explícitos no realiza una tirada de éxito', () => {
        jest.spyOn(module.get(RngService), 'rollChance').mockReturnValue(false);
        const input = character(IdItem.MAGIA_VERDE);
        setFour(input);
        const result = actions.changeExplicitBonuses(input, { itemId: 'equipment' });
        expect(result.response.outcome).toBe('success');
        expect(result.response.item.explicitBonus).toHaveLength(4);
        expect(module.get(RngService).rollChance).not.toHaveBeenCalled();
    });

    it('rechaza cambio sin bonus, material ausente, equipo ausente y objetivos que no son equipo', () => {
        const input = character(IdItem.FUERZA_VERDE);
        const before = structuredClone(input);
        const generate = jest.spyOn(module.get(GenerateBonusService), 'generateBonus');
        expect(() => actions.changeExplicitBonuses(input, { itemId: 'equipment' })).toThrow('no tiene bonus');
        expect(() => actions.changeBonuses6_7(input, { itemId: 'equipment' })).toThrow('no tiene bonus');
        expect(() => actions.addFifthBonus(input, { itemId: 'missing' })).toThrow('inventario');
        expect(() => actions.addExplicitBonus(input, { itemId: 'material' })).toThrow('debe ser equipo');
        expect(() => actions.addBonus6_7(input, { itemId: 'equipment' })).toThrow('material requerido');
        expect(generate).not.toHaveBeenCalled();
        expect(module.get(RngService).rollChance).not.toHaveBeenCalled();
        expect(input).toEqual(before);
    });

    it('respeta la restricción de legendarios y permite sus bonus 6/7', () => {
        const input = character(IdItem.OBJETO_DE_ASCENDENCIA);
        equipment(input).legendary = true;
        expect(() => actions.addExplicitBonus(input, { itemId: 'equipment' })).toThrow('legendarios');
        expect(actions.addBonus6_7(input, { itemId: 'equipment' }).response.item.bonus6_7).toHaveLength(1);
    });

    it('la ruta autoriza y guarda inventario y material con la misma sesión', async () => {
        const input = character(IdItem.FUERZA_VERDE);
        repository.getCharacterById.mockResolvedValue({ ...input, user_owner: 'owner' });
        const response = await request(app.getHttpServer()).post(`/npc/encantador/characters/${characterId}/explicit/add`)
            .send({ itemId: 'equipment' }).expect(200);
        expect(response.body.data.item.explicitBonus).toHaveLength(1);
        expect(response.body.data.item).toMatchObject({ weight: 0.4, maxWeight: 21, rarity: 'Magico' });
        const persisted = repository.updateCharacterById.mock.calls[0][1].inventario;
        expect(persisted.find(item => item.id === 'equipment')).toEqual(response.body.data.item);
        expect(repository.getCharacterById).toHaveBeenCalledWith(characterId, session);
        expect(repository.updateCharacterById).toHaveBeenCalledWith(characterId, expect.objectContaining({ inventario: expect.any(Array) }), session);
        expect(session.endSession).toHaveBeenCalledTimes(1);
    });

    it('devuelve el fallo como resultado de juego y persiste el consumo desde la ruta', async () => {
        jest.spyOn(module.get(RngService), 'rollChance').mockReturnValue(false);
        const input = character(IdItem.FUERZA_VERDE);
        repository.getCharacterById.mockResolvedValue({ ...input, user_owner: 'owner' });
        const response = await request(app.getHttpServer()).post(`/npc/encantador/characters/${characterId}/explicit/add`)
            .send({ itemId: 'equipment' }).expect(200);
        expect(response.body.data.outcome).toBe('failed');
        expect(response.body.data.item).toEqual(module.get(BonusService).updateItemWeightAndRarity(structuredClone(equipment(input))));
        const persisted = repository.updateCharacterById.mock.calls[0][1].inventario;
        expect(persisted.find(item => item.id === 'material').cantidad).toBe(1);
        expect(persisted.find(item => item.id === 'equipment')).toEqual(response.body.data.item);
        expect(session.endSession).toHaveBeenCalledTimes(1);
    });

    it('rechaza personajes ajenos y libera la sesión sin guardar', async () => {
        repository.getCharacterById.mockResolvedValue({ ...character(IdItem.FUERZA_VERDE), user_owner: 'other' });
        await expect(module.get(EnchantOrchestratorService).addExplicitBonus(characterId, 'owner', { itemId: 'equipment' }))
            .rejects.toThrow(ForbiddenException);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
        expect(session.endSession).toHaveBeenCalledTimes(1);
    });

    it('valida el DTO antes de acceder al personaje', async () => {
        await request(app.getHttpServer()).post(`/npc/encantador/characters/${characterId}/explicit/add`).send({ itemId: ' ' }).expect(400);
        expect(repository.getCharacterById).not.toHaveBeenCalled();
    });

    it('no guarda cuando falta el material requerido y libera la sesión', async () => {
        const input = character(IdItem.MAGIA_VERDE);
        const before = structuredClone(input);
        repository.getCharacterById.mockResolvedValue({ ...input, user_owner: 'owner' });
        await expect(module.get(EnchantOrchestratorService).addExplicitBonus(characterId, 'owner', { itemId: 'equipment' }))
            .rejects.toThrow('material requerido');
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
        expect(session.endSession).toHaveBeenCalledTimes(1);
        expect(input).toEqual(before);
    });

    it('propaga un error de guardado sin mutar el inventario leído y libera la sesión', async () => {
        const input = character(IdItem.FUERZA_VERDE);
        const before = structuredClone(input);
        repository.getCharacterById.mockResolvedValue({ ...input, user_owner: 'owner' });
        repository.updateCharacterById.mockRejectedValueOnce(new Error('fallo de guardado'));
        await expect(module.get(EnchantOrchestratorService).addExplicitBonus(characterId, 'owner', { itemId: 'equipment' }))
            .rejects.toThrow('fallo de guardado');
        expect(session.endSession).toHaveBeenCalledTimes(1);
        expect(input).toEqual(before);
    });
});
