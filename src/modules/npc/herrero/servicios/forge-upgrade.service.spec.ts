import { MissionRewardDeliveryService } from '../../../misiones/services/mission-reward-delivery.service';
import { stubMissionRewardDelivery } from '../../../misiones/testing/mission-reward-delivery.stub';
import { BadRequestException, ForbiddenException, INestApplication, ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { IdItem } from 'netim2-shared';
import type { CharacterPersistence, ForgeAttemptModifierConfig, ForgeUpgradeLv, IdItemList } from 'netim2-shared';
import { ItemModule } from '../../../item/item.module';
import { ItemService } from '../../../item/item.service';
import { InventoryItemFactory } from '../../../inventory/factories/inventory-item.factory';
import { GENERAL_CHARACTER } from '../../../character/const/general-character.const';
import { CharacterRepository } from '../../../character/repository/character-repository';
import { CharacterMapper } from '../../../character/mapper/character-mapper';
import { AccessTokenGuard } from '../../../auth/guards/access-token.guard';
import { RngService } from '../../../shared/services/rng.service';
import { FORGE_MATERIAL_REQUIREMENTS } from '../const/forge-material-requirements.const';
import { FORGE_ATTEMPT_MODIFIERS_CONFIG } from '../config/forge-attempt-modifiers.config';
import { FORGE_PIEDRA_YANG_COST_CONFIG } from '../config/forge-piedra-yang-cost.config';
import { ForgeController } from '../controller/forge.controller';
import { ForgeActionsService } from './forge-actions.service';
import { ForgeCalculationService } from './forge-calculation.service';
import { ForgeOrchestratorService } from './forge-orchestrator.service';
import { MissionProgressService } from '../../../misiones/services/mission-progress.service';
import { withEquipmentForge } from '../../../item/utils/equipment-forge';

describe('Ejecución de mejoras del herrero', () => {
    let module: TestingModule;
    let app: INestApplication;
    let items: ItemService;
    let actions: ForgeActionsService;
    let forge: ForgeOrchestratorService;
    let roll: jest.SpyInstance;
    const group = FORGE_MATERIAL_REQUIREMENTS.find(entry => entry.idItems.includes(IdItem.ESPADA))!;
    const originalRequirements = structuredClone(group.requirementsByUpgrade);
    const modifiers = FORGE_ATTEMPT_MODIFIERS_CONFIG as Partial<Record<IdItemList, ForgeAttemptModifierConfig>>;
    const originalModifiers = structuredClone(modifiers);
    const repository = { getCharacterById: jest.fn(), updateCharacterById: jest.fn() };
    const session = { withTransaction: jest.fn(async callback => callback()), endSession: jest.fn() };
    const connection = { startSession: jest.fn(async () => session) };
    const rng = { randomNumberInRange: jest.fn() };
    const characterId = '507f1f77bcf86cd799439011';

    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemModule], controllers: [ForgeController],
            providers: [{ provide: MissionRewardDeliveryService, useValue: stubMissionRewardDelivery() }, ForgeActionsService, ForgeCalculationService, ForgeOrchestratorService, RngService, MissionProgressService,
                { provide: CharacterRepository, useValue: repository },
                { provide: CharacterMapper, useValue: { fromDb: document => document } },
                { provide: getConnectionToken(), useValue: connection }],
        }).overrideProvider(RngService).useValue(rng).overrideGuard(AccessTokenGuard).useValue({ canActivate: context => {
            context.switchToHttp().getRequest().user = { accountId: 'owner' };
            return true;
        } }).compile();
        items = module.get(ItemService);
        actions = module.get(ForgeActionsService);
        forge = module.get(ForgeOrchestratorService);
        roll = rng.randomNumberInRange;
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
        await app.init();
    });
    beforeEach(() => {
        jest.clearAllMocks();
        roll.mockReset().mockReturnValue(0);
        modifiers[IdItem.MANUAL_DEL_HERRERO] = { ...originalModifiers[IdItem.MANUAL_DEL_HERRERO]!, successChanceBonus: 40 };
        group.requirementsByUpgrade = { 6: [{ idItem: IdItem.GARRA_DE_LOBO, quantity: 2 }],
            8: [{ idItem: IdItem.GARRA_DE_LOBO, quantity: 2 }], 9: [] };
        repository.updateCharacterById.mockResolvedValue({});
    });
    afterEach(() => {
        group.requirementsByUpgrade = structuredClone(originalRequirements);
        for (const key of Object.keys(modifiers)) delete modifiers[Number(key) as IdItemList];
        Object.assign(modifiers, structuredClone(originalModifiers));
    });
    afterAll(async () => { await app.close(); });

    function utility(idItem: IdItemList, cantidad: number, id: string) {
        const [base] = items.getItems({ items: [{ idItem }] });
        if (base.type !== 'utility') throw new Error('Consumible de prueba inválido');
        return { ...InventoryItemFactory.create(base, { row: 0, col: 3 }), id, cantidad };
    }

    function character(upgradeLv: ForgeUpgradeLv = 5, durability = 3): CharacterPersistence {
        const [base] = items.getItems({ items: [{ idItem: IdItem.ESPADA, upgradeLv }] });
        if (base.type !== 'equip') throw new Error('Equipo de prueba inválido');
        return { ...structuredClone(GENERAL_CHARACTER), yang: 1_000_000, inventario: [
            { ...base, id: 'sword', position: { row: 0, col: 0 }, forge: { durability } },
            utility(IdItem.GARRA_DE_LOBO, 5, 'material'),
            utility(IdItem.MANUAL_DEL_HERRERO, 2, 'manual'),
            utility(IdItem.PERGAMINO_BENDICION, 2, 'blessing'),
        ] };
    }

    function stoneCharacter(upgradeLv: ForgeUpgradeLv = 3, durability = 3,
        idItem: IdItemList = IdItem.PIEDRA_DE_IRA): CharacterPersistence {
        const [base] = items.getItems({ items: [{ idItem, upgradeLv }] });
        if (base.type !== 'utility' || base.type_utility !== 'piedra') throw new Error('Piedra de prueba inválida');
        const input = character();
        const stone = { ...withEquipmentForge(base), id: 'stone', position: { row: 0, col: 0 }, forge: { durability } };
        input.inventario[0] = stone;
        return input;
    }

    it('las piedras nuevas empiezan en 3 y la hidratación conserva 0, 1 y 2', () => {
        const [base] = items.getItems({ items: [{ idItem: IdItem.PIEDRA_DE_IRA }] });
        expect(base).toMatchObject({ forge: { durability: 3 } });
        for (const durability of [0, 1, 2]) {
            const saved = stoneCharacter(3, durability).inventario[0];
            expect(items.getUpdatedInventoryItem(saved)).toMatchObject({ forge: { durability } });
            expect(InventoryItemFactory.create(saved, { row: 1, col: 0 })).toMatchObject({ forge: { durability } });
        }
    });

    it('previsualiza y mejora una piedra recalculando sus bonus y conservando identidad y durabilidad', () => {
        const input = stoneCharacter(3, 2);
        const before = structuredClone(input);
        const preview = actions.previewUpgrade(input, { itemId: 'stone' });
        expect(preview.item).toMatchObject({ type: 'utility', type_utility: 'piedra', upgradeLv: 4, forge: { durability: 2 } });
        const { response, changes } = actions.upgradeItem(input, { itemId: 'stone' });
        expect(response.outcome).toBe('success');
        expect(response.item).toMatchObject({ id: 'stone', upgradeLv: 4, forge: { durability: 2 }, position: input.inventario[0].position });
        expect(response.item?.implicitBonus).toEqual(preview.item.implicitBonus);
        const saved = input.inventario[0];
        if (saved.type !== 'utility' || saved.type_utility !== 'piedra') throw new Error('Piedra de prueba inválida');
        expect(response.item?.implicitBonus).not.toEqual(saved.implicitBonus);
        expect(changes.inventario.find(item => item.id === 'stone')).toEqual(response.item);
        expect(response.nextPreview?.targetUpgradeLv).toBe(5);
        expect(input).toEqual(before);
    });

    it('consulta y cobra la tabla de piedras sin cambiar el precio del equipo', () => {
        const original = FORGE_PIEDRA_YANG_COST_CONFIG[4];
        const calculation = module.get(ForgeCalculationService);
        const equipmentCost = calculation.getYangCost(1, 4);
        try {
            Object.defineProperty(FORGE_PIEDRA_YANG_COST_CONFIG, 4, {
                value: { fixedCost: 4321, perRequiredLevel: 100 }, configurable: true, enumerable: true, writable: true,
            });
            const input = stoneCharacter(3);
            expect(actions.previewUpgrade(input, { itemId: 'stone' }).yangCost).toBe(4321);
            const { response, changes } = actions.upgradeItem(input, { itemId: 'stone' });
            expect(response.yang).toBe(input.yang - 4321);
            expect(changes.yang).toBe(response.yang);
            expect(calculation.getYangCost(2, 4, 'piedra')).toBe(4521);
            expect(calculation.getYangCost(1, 4)).toBe(equipmentCost);
        } finally {
            Object.defineProperty(FORGE_PIEDRA_YANG_COST_CONFIG, 4, { value: original });
        }
    });

    it('una piedra antigua sin forge recibe durabilidad 3 al mejorar', () => {
        const input = stoneCharacter();
        delete (input.inventario[0] as unknown as { forge?: unknown }).forge;
        expect(actions.upgradeItem(input, { itemId: 'stone' }).response.item).toMatchObject({ forge: { durability: 3 } });
    });

    it('desgasta una piedra en 1 sin cambiar su upgrade', () => {
        roll.mockReturnValueOnce(99).mockReturnValueOnce(0);
        const result = actions.upgradeItem(stoneCharacter(3, 2), { itemId: 'stone' }).response;
        expect(result.outcome).toBe('durability_loss');
        expect(result.item).toMatchObject({ type_utility: 'piedra', upgradeLv: 3, forge: { durability: 1 } });
        expect(result.nextPreview?.durability.current).toBe(1);
    });

    it('destruye una piedra sin durabilidad cuando falla', () => {
        roll.mockReturnValueOnce(99).mockReturnValueOnce(0);
        const result = actions.upgradeItem(stoneCharacter(3, 0), { itemId: 'stone' });
        expect(result.response.outcome).toBe('destroyed');
        expect(result.response.item).toBeNull();
        expect(result.response.nextPreview).toBeNull();
        expect(result.response.updatedItems).toContainEqual({ id: 'stone' });
        expect(result.changes.inventario.some(item => item.id === 'stone')).toBe(false);
    });

    it('la bendición baja la piedra un nivel, recalcula sus bonus y conserva la durabilidad', () => {
        roll.mockReturnValue(99);
        const input = stoneCharacter(3, 1);
        const result = actions.upgradeItem(input, { itemId: 'stone', modifierIdItem: IdItem.PERGAMINO_BENDICION }).response;
        expect(result.outcome).toBe('downgraded');
        expect(result.item).toMatchObject({ upgradeLv: 2, forge: { durability: 1 } });
        const [expected] = items.getItems({ items: [{ idItem: IdItem.PIEDRA_DE_IRA, upgradeLv: 2 }] });
        if (expected.type !== 'utility' || expected.type_utility !== 'piedra') throw new Error('Piedra de prueba inválida');
        expect(result.item?.implicitBonus).toEqual(expected.implicitBonus);
        expect(result.updatedItems).toContainEqual({ id: 'blessing', cantidad: 1 });
        expect(roll).toHaveBeenCalledTimes(1);
    });

    it.each([IdItem.PIEDRA_CONTRA_CHAMANES, IdItem.PIEDRA_DE_IRA])('respeta el máximo +5 de la piedra %i', idItem => {
        const result = actions.upgradeItem(stoneCharacter(4, 3, idItem), { itemId: 'stone' }).response;
        expect(result.item?.upgradeLv).toBe(5);
        expect(result.nextPreview).toBeNull();
        expect(() => actions.upgradeItem(stoneCharacter(5, 3, idItem), { itemId: 'stone' })).toThrow(BadRequestException);
    });

    it('rechaza utilidades ajenas a piedras y piedras apiladas sin consumir recursos', () => {
        const input = stoneCharacter();
        const before = structuredClone(input);
        expect(() => actions.upgradeItem(input, { itemId: 'manual' })).toThrow(BadRequestException);
        if (input.inventario[0].type === 'utility') input.inventario[0].cantidad = 2;
        expect(() => actions.upgradeItem(input, { itemId: 'stone' })).toThrow(BadRequestException);
        expect(input.yang).toBe(before.yang);
        expect(roll).not.toHaveBeenCalled();
    });

    it('la ruta acepta y persiste una piedra y sus recursos finales', async () => {
        repository.getCharacterById.mockResolvedValue({ ...stoneCharacter(), user_owner: 'owner' });
        const response = await request(app.getHttpServer()).post(`/npc/herrero/characters/${characterId}/upgrade`)
            .send({ itemId: 'stone' }).expect(200);
        expect(response.body.data.item).toMatchObject({ id: 'stone', type_utility: 'piedra', upgradeLv: 4, forge: { durability: 3 } });
        expect(repository.updateCharacterById).toHaveBeenCalledWith(characterId, {
            inventario: expect.arrayContaining([expect.objectContaining({ id: 'stone', upgradeLv: 4 })]),
            yang: response.body.data.yang,
        }, session);
    });

    it('mejora, recalcula stats, consume materiales y devuelve la próxima mejora sin mutar la entrada', () => {
        const input = character();
        const before = structuredClone(input);
        const price = actions.previewUpgrade(input, { itemId: 'sword' }).yangCost;
        const { response, changes } = actions.upgradeItem(input, { itemId: 'sword' });
        expect(response.outcome).toBe('success');
        expect(response.item).toMatchObject({ id: 'sword', upgradeLv: 6, forge: { durability: 3 } });
        expect(response.item?.price).toBe(326);
        expect(response.nextPreview?.item.price).toBe(428);
        expect(response.item?.implicitBonus).not.toEqual(input.inventario[0].type === 'equip' ? input.inventario[0].implicitBonus : []);
        expect(response.yang).toBe(input.yang - price);
        expect(response.updatedItems).toEqual([{ id: 'material', cantidad: 3 }]);
        expect(response.nextPreview?.targetUpgradeLv).toBe(7);
        expect(changes.inventario.find(item => item.id === 'sword')).toEqual(response.item);
        expect(input).toEqual(before);
        expect(roll).toHaveBeenCalledTimes(1);
    });

    it('aplica los multiplicadores también en la vista previa y consume el bonificador', () => {
        modifiers[IdItem.MANUAL_DEL_HERRERO]!.resourceMultiplier = { yang: 2, materials: 1.5 };
        const input = character();
        const base = actions.previewUpgrade(input, { itemId: 'sword' });
        const modified = actions.previewUpgrade(input, { itemId: 'sword', modifierItemId: 'manual' });
        expect(modified.yangCost).toBe(base.yangCost * 2);
        expect(modified.materials[0].quantity).toBe(3);
        expect(modified.chances.success).toBe(70);
        const { response } = actions.upgradeItem(input, { itemId: 'sword', modifierIdItem: IdItem.MANUAL_DEL_HERRERO });
        expect(response.yang).toBe(input.yang - modified.yangCost);
        expect(response.updatedItems).toEqual([{ id: 'material', cantidad: 2 }, { id: 'manual', cantidad: 1 }]);
    });

    it('el fallo sin protección hace otra tirada y puede desgastar sin reducir el upgrade', () => {
        roll.mockReturnValueOnce(99).mockReturnValueOnce(0);
        const input = character();
        const result = actions.upgradeItem(input, { itemId: 'sword' }).response;
        expect(result.outcome).toBe('durability_loss');
        expect(result.item).toMatchObject({ upgradeLv: 5, forge: { durability: 2 } });
        expect(result.updatedItems).toEqual([{ id: 'material', cantidad: 3 }]);
        expect(roll).toHaveBeenNthCalledWith(2, 0, 50, true);
    });

    it.each([0, 1, 2, 3])('destruye el equipo con durabilidad %i si la segunda tirada cae en destrucción', durability => {
        roll.mockReturnValueOnce(99).mockReturnValueOnce(49.999);
        const input = character(5, durability);
        const result = actions.upgradeItem(input, { itemId: 'sword' });
        expect(result.response.outcome).toBe('destroyed');
        expect(result.response.item).toBeNull();
        expect(result.response.nextPreview).toBeNull();
        expect(result.response.updatedItems).toEqual([{ id: 'sword' }, { id: 'material', cantidad: 3 }]);
        expect(result.changes.inventario.some(item => item.id === 'sword')).toBe(false);
    });

    it.each([0, 1, 2, 3])('la bendición baja de +7 a +6, recalcula stats y conserva durabilidad %i', durability => {
        roll.mockReturnValue(99);
        const input = character(7, durability);
        const result = actions.upgradeItem(input, { itemId: 'sword', modifierIdItem: IdItem.PERGAMINO_BENDICION }).response;
        expect(result.outcome).toBe('downgraded');
        expect(result.item).toMatchObject({ upgradeLv: 6, forge: { durability } });
        const expected = items.getItems({ items: [{ idItem: IdItem.ESPADA, upgradeLv: 6 }] })[0];
        expect(result.item?.implicitBonus).toEqual(expected.type === 'equip' ? expected.implicitBonus : []);
        expect(result.nextPreview?.targetUpgradeLv).toBe(7);
        expect(result.updatedItems).toContainEqual({ id: 'blessing', cantidad: 1 });
        expect(roll).toHaveBeenCalledTimes(1);
    });

    it('un protector sin penalización conserva nivel y durabilidad', () => {
        modifiers[IdItem.PERGAMINO_BENDICION]!.upgradeLvLossOnProtectedFailure = 0;
        roll.mockReturnValue(99);
        const result = actions.upgradeItem(character(5, 0), { itemId: 'sword', modifierIdItem: IdItem.PERGAMINO_BENDICION }).response;
        expect(result.outcome).toBe('protected_failure');
        expect(result.item).toMatchObject({ upgradeLv: 5, forge: { durability: 0 } });
    });

    it('permite usar el mineral protector del catálogo y consume su instancia', () => {
        const input = character(5, 1);
        input.inventario.push(utility(IdItem.MINERAL_DE_HIERRO_MAGICO, 1, 'magic-mineral'));
        roll.mockReturnValue(99);
        const result = actions.upgradeItem(input, { itemId: 'sword', modifierIdItem: IdItem.MINERAL_DE_HIERRO_MAGICO }).response;
        expect(result.outcome).toBe('protected_failure');
        expect(result.item).toMatchObject({ upgradeLv: 5, forge: { durability: 1 } });
        expect(result.updatedItems).toContainEqual({ id: 'magic-mineral' });
    });

    it('redondea costes fraccionarios hacia arriba y rechaza multiplicadores inválidos antes de tirar', () => {
        modifiers[IdItem.MANUAL_DEL_HERRERO]!.resourceMultiplier = { yang: 0.5, materials: 0.25 };
        const input = character();
        const preview = actions.previewUpgrade(input, { itemId: 'sword', modifierItemId: 'manual' });
        expect(preview.materials[0].quantity).toBe(1);
        modifiers[IdItem.MANUAL_DEL_HERRERO]!.resourceMultiplier!.materials = -1;
        expect(() => actions.upgradeItem(input, { itemId: 'sword', modifierIdItem: IdItem.MANUAL_DEL_HERRERO })).toThrow();
        expect(roll).not.toHaveBeenCalled();
    });

    it('no devuelve próxima mejora al alcanzar +9', () => {
        const result = actions.upgradeItem(character(8), { itemId: 'sword' }).response;
        expect(result.item?.upgradeLv).toBe(9);
        expect(result.nextPreview).toBeNull();
    });

    it('suma materiales y bonificador del mismo idItem, repartiendo el consumo entre stacks', () => {
        group.requirementsByUpgrade[6] = [{ idItem: IdItem.MANUAL_DEL_HERRERO, quantity: 2 }];
        const input = character();
        input.inventario.push(utility(IdItem.MANUAL_DEL_HERRERO, 2, 'manual2'));
        const result = actions.upgradeItem(input, { itemId: 'sword', modifierIdItem: IdItem.MANUAL_DEL_HERRERO }).response;
        expect(result.updatedItems).toEqual([{ id: 'manual' }, { id: 'manual2', cantidad: 1 }]);
    });

    it.each(['yang', 'material', 'modifier', 'targetMaterial', 'maxUpgrade', 'unknownModifier', 'incompatibleModifier'] as const)
    ('rechaza %s antes de tirar y sin mutaciones', reason => {
        const input = character();
        let modifierIdItem: IdItemList | undefined;
        if (reason === 'yang') input.yang = 0;
        if (reason === 'material') input.inventario = input.inventario.filter(item => item.id !== 'material');
        if (reason === 'modifier') {
            input.inventario = input.inventario.filter(item => item.id !== 'manual');
            modifierIdItem = IdItem.MANUAL_DEL_HERRERO;
        }
        if (reason === 'targetMaterial') group.requirementsByUpgrade[6] = [{ idItem: IdItem.ESPADA, quantity: 1 }];
        if (reason === 'maxUpgrade' && input.inventario[0].type === 'equip') input.inventario[0].upgradeLv = 9;
        if (reason === 'unknownModifier') modifierIdItem = IdItem.GARRA_DE_LOBO;
        if (reason === 'incompatibleModifier') {
            modifiers[IdItem.MANUAL_DEL_HERRERO]!.allowedTargetUpgradeLvs = [9];
            modifierIdItem = IdItem.MANUAL_DEL_HERRERO;
        }
        const before = structuredClone(input);
        expect(() => actions.upgradeItem(input, { itemId: 'sword', modifierIdItem })).toThrow(BadRequestException);
        expect(input).toEqual(before);
        expect(roll).not.toHaveBeenCalled();
    });

    it('guarda inventario y yang juntos con la misma sesión desde la ruta HTTP', async () => {
        const input = { ...character(), user_owner: 'owner' };
        repository.getCharacterById.mockResolvedValue(input);
        const response = await request(app.getHttpServer()).post(`/npc/herrero/characters/${characterId}/upgrade`)
            .send({ itemId: 'sword', modifierIdItem: IdItem.MANUAL_DEL_HERRERO }).expect(200);
        expect(response.body.data.outcome).toBe('success');
        expect(repository.getCharacterById).toHaveBeenCalledWith(characterId, session);
        expect(repository.updateCharacterById).toHaveBeenCalledWith(characterId,
            { inventario: expect.any(Array), yang: response.body.data.yang }, session);
        expect(session.endSession).toHaveBeenCalledTimes(1);
    });

    it('rechaza DTOs inválidos sin iniciar una transacción', async () => {
        await request(app.getHttpServer()).post(`/npc/herrero/characters/${characterId}/upgrade`)
            .send({ itemId: 'sword', modifierIdItem: '10000' }).expect(400);
        expect(connection.startSession).not.toHaveBeenCalled();
    });

    it('rechaza personajes ajenos y libera la sesión sin tirar ni guardar', async () => {
        repository.getCharacterById.mockResolvedValue({ ...character(), user_owner: 'other' });
        await expect(forge.upgradeItem(characterId, 'owner', { itemId: 'sword' })).rejects.toThrow(ForbiddenException);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
        expect(roll).not.toHaveBeenCalled();
        expect(session.endSession).toHaveBeenCalledTimes(1);
    });

    it('propaga errores de guardado y libera la sesión sin mutar el documento leído', async () => {
        const input = { ...character(), user_owner: 'owner' };
        const before = structuredClone(input);
        repository.getCharacterById.mockResolvedValue(input);
        repository.updateCharacterById.mockRejectedValue(new Error('write failed'));
        await expect(forge.upgradeItem(characterId, 'owner', { itemId: 'sword' })).rejects.toThrow('write failed');
        expect(input).toEqual(before);
        expect(session.endSession).toHaveBeenCalledTimes(1);
    });
});
