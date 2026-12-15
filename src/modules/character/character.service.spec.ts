import { Test, TestingModule } from '@nestjs/testing';
import { getConnectionToken } from '@nestjs/mongoose';
import type { BonusInItem, EquipType, InventoryItem } from 'netim2-shared';
import { IdItem } from 'netim2-shared';
import { BonusModule } from '../bonus/bonus.module';
import { BonusService } from '../bonus/bonus.service';
import { BONUS_LIST } from '../bonus/const/bonus-list.cons';
import { ITEM_LIST } from '../item/const/items.const';
import { ItemModule } from '../item/item.module';
import { ItemService } from '../item/item.service';
import { UserService } from '../user/user.service';
import { CharacterService } from './character.service';
import { GENERAL_CHARACTER } from './const/general-character.const';
import { CharacterMapper } from './mapper/character-mapper';
import { CharacterRepository } from './repository/character-repository';
import { CharacterBuffService } from './services/item-use/character-buff.service';
import { UpdateStatsService } from './services/stats/update-stats.service';

describe('CharacterService.getCharacterById', () => {
    let module: TestingModule;
    let service: CharacterService;
    let items: ItemService;
    let bonuses: BonusService;
    const characterId = '507f1f77bcf86cd799439011';
    const repository = { getCharacterById: jest.fn(), updateCharacterById: jest.fn() };
    const stats = { updateStats: jest.fn((stats, _race, _equipment, attributes) => ({
        stats: structuredClone(stats), attributes: structuredClone(attributes),
    })) };

    beforeAll(async () => {
        module = await Test.createTestingModule({
            imports: [ItemModule, BonusModule],
            providers: [CharacterService, CharacterMapper,
                { provide: CharacterRepository, useValue: repository },
                { provide: UserService, useValue: {} },
                { provide: CharacterBuffService, useValue: { removeExpiredBuffs: buffs => buffs } },
                { provide: UpdateStatsService, useValue: stats },
                { provide: getConnectionToken(), useValue: {} },
            ],
        }).compile();
        service = module.get(CharacterService);
        items = module.get(ItemService);
        bonuses = module.get(BonusService);
    });
    beforeEach(() => jest.clearAllMocks());
    afterEach(() => jest.restoreAllMocks());
    afterAll(async () => { await module.close(); });

    function bonus(ref: BonusInItem['bonusRef']): BonusInItem {
        const definition = BONUS_LIST.find(entry => entry.bonus_ref_name === ref &&
            entry.category.type === 'generic' && entry.category.tier === 3)!;
        return { bonusFullName: definition.full_name, bonusRef: ref, category: definition.category,
            bonusValue: definition.values.max, effects: definition.effects,
            displayFormat: definition.displayFormat, origin: 'random' };
    }

    function equipment(id: string, explicitBonus: BonusInItem[]): InventoryItem & EquipType {
        const base = items.getCoreItemInfoByIdItem(IdItem.ESPADA);
        if (base.type !== 'equip') throw new Error('Equipo de prueba inválido');
        return { ...base, id, position: { row: 0, col: 0 }, itemLv: 100,
            explicitBonus, implicitBonus: [], randomImplicitBonus: [], weight: 999, rarity: 'Ancestral' };
    }

    function perfectBonuses(): BonusInItem[] {
        return (['veneno', 'STR', 'INT', 'DEX', 'VIT'] as const).map(ref => bonus(ref));
    }

    function character() {
        const material = items.getCoreItemInfoByIdItem(IdItem.FUERZA_VERDE);
        if (material.type !== 'utility') throw new Error('Material de prueba inválido');
        return {
            ...structuredClone(GENERAL_CHARACTER), _id: characterId, user_owner: 'owner', equipo_selected: 2 as const,
            inventario: [equipment('inventory-equipment', perfectBonuses()),
                { ...material, id: 'material', position: { row: 2, col: 0 }, cantidad: 2 }],
            equipo_1: [equipment('set-1', perfectBonuses())],
            equipo_2: [equipment('set-2', [bonus('veneno')])],
            equipo_3: [equipment('set-3', [])],
        };
    }

    it('actualiza inventario y los tres conjuntos, conserva instancias y calcula stats con el activo hidratado', async () => {
        const source = character();
        const original = structuredClone(source);
        const catalogBefore = structuredClone(ITEM_LIST);
        repository.getCharacterById.mockResolvedValue(source);
        const result = await service.getCharacterById(characterId, 'owner');
        expect(result.id).toBe(characterId);
        expect(result.inventario[0]).toMatchObject({ id: 'inventory-equipment', weight: 15, rarity: 'Ancestral',
            position: { row: 0, col: 0 }, itemLv: 100 });
        expect(result.equipo_1[0]).toMatchObject({ id: 'set-1', weight: 15, rarity: 'Ancestral' });
        expect(result.equipo_2[0]).toMatchObject({ id: 'set-2', weight: 3, rarity: 'Magico' });
        expect(result.equipo_3[0]).toMatchObject({ id: 'set-3', weight: 0, rarity: 'Comun' });
        expect(result.equipo_2[0].implicitBonus.length).toBeGreaterThan(0);
        expect(result.inventario[1]).toEqual(items.getUpdatedInventoryItem(source.inventario[1]));
        expect(result.inventario[1]).not.toHaveProperty('rarity');
        expect(stats.updateStats).toHaveBeenCalledWith(source.stats, source.raza, result.equipo_2,
            source.atributos, source.buffos, source.lv, source.especialidad, source.reino);
        expect(source).toEqual(original);
        expect(ITEM_LIST).toEqual(catalogBefore);
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
    });

    it('valida propiedad antes de hidratar o valorar los ítems', async () => {
        repository.getCharacterById.mockResolvedValue({ ...character(), user_owner: 'another-owner' });
        const hydrate = jest.spyOn(items, 'getUpdatedInventoryItem');
        const rate = jest.spyOn(bonuses, 'updateItemWeightAndRarity');
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        await expect(service.getCharacterById(characterId, 'owner')).rejects.toThrow();
        expect(hydrate).not.toHaveBeenCalled();
        expect(rate).not.toHaveBeenCalled();
        expect(stats.updateStats).not.toHaveBeenCalled();
    });

    it('devuelve el precio de venta actualizado en inventario y en los tres equipos al obtener el personaje', async () => {
        const source = character();
        for (const item of [...source.inventario, ...source.equipo_1, ...source.equipo_2, ...source.equipo_3]) {
            if (item.type !== 'equip') continue;
            item.explicitBonus = [];
            item.upgradeLv = 3;
            item.price = 999999;
        }
        const before = structuredClone(source);
        repository.getCharacterById.mockResolvedValue(source);
        const result = await service.getCharacterById(characterId, 'owner');
        for (const item of [...result.inventario, ...result.equipo_1, ...result.equipo_2, ...result.equipo_3]) {
            if (item.type === 'equip') expect(item).toMatchObject({ price: 174, rarity: 'Comun', upgradeLv: 3 });
        }
        expect(source).toEqual(before);
    });

    it('admite inventarios y conjuntos vacíos sin agregar ítems ni escribir en MongoDB', async () => {
        repository.getCharacterById.mockResolvedValue({ ...character(), inventario: [], equipo_1: [], equipo_2: [], equipo_3: [] });
        const result = await service.getCharacterById(characterId, 'owner');
        expect(result).toMatchObject({ inventario: [], equipo_1: [], equipo_2: [], equipo_3: [] });
        expect(repository.updateCharacterById).not.toHaveBeenCalled();
    });
});
