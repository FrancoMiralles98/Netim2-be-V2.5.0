import { ForbiddenException, INestApplication, ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { IdItem } from 'netim2-shared';
import type { CharacterPersistence, IdItemList } from 'netim2-shared';
import { AccessTokenGuard } from '../../../auth/guards/access-token.guard';
import { BonusModule } from '../../../bonus/bonus.module';
import { BONUS_LIST } from '../../../bonus/const/bonus-list.cons';
import type { BonusInItem } from 'netim2-shared';
import { GenerateBonusService } from '../../../bonus/services/generateBonus/generate-bonus.service';
import { GENERAL_CHARACTER } from '../../../character/const/general-character.const';
import { CharacterMapper } from '../../../character/mapper/character-mapper';
import { CharacterRepository } from '../../../character/repository/character-repository';
import { ItemModule } from '../../../item/item.module';
import { ItemService } from '../../../item/item.service';
import { InventoryItemFactory } from '../../../inventory/factories/inventory-item.factory';
import { BonusSharedService } from '../../../shared/services/bonus-shared.service';
import { RngService } from '../../../shared/services/rng.service';
import { SharedModule } from '../../../shared/shared.module';
import { EnchantController } from '../controller/enchant.controller';
import { EnchantActionsService } from './enchant-actions.service';
import { EnchantOrchestratorService } from './enchant-orchestrator.service';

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
            providers: [EnchantActionsService, EnchantOrchestratorService,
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
        expect(result.response.item).toEqual(equipment(before));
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

    it('actualiza la rareza a Ancestral al añadir un quinto bonus que alcanza el máximo del arma', () => {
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
        expect(result.response.item).toMatchObject({ weight: 15, rarity: 'Ancestral' });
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
        expect(result.response.item).toEqual(equipment(before));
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
        expect(response.body.data.item).toMatchObject({ weight: 0.4, rarity: 'Magico' });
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
        expect(response.body.data.item).toEqual(equipment(input));
        const persisted = repository.updateCharacterById.mock.calls[0][1].inventario;
        expect(persisted.find(item => item.id === 'material').cantidad).toBe(1);
        expect(persisted.find(item => item.id === 'equipment')).toEqual(equipment(input));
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
