import { Test, TestingModule } from '@nestjs/testing';
import type { BonusInItem, BonusRefKeys, BonusTierLv, EquipType, subTypeEquip } from 'netim2-shared';
import { BonusModule } from '../bonus.module';
import { BonusService } from '../bonus.service';
import { BONUS_LIST } from '../const/bonus-list.cons';
import { BonusWeightService } from './bonus-weight.service';
import { ItemLevelScalingService } from './generateBonus/item-level-scaling.service';
import { ItemWeightRarityService } from './item-weight-rarity.service';

describe('ItemWeightRarityService', () => {
    const scaling = new ItemLevelScalingService();
    const service = new ItemWeightRarityService(new BonusWeightService(), scaling);
    function bonus(ref: BonusRefKeys, tier: BonusTierLv, itemLv = 100, value?: number): BonusInItem {
        const definition = BONUS_LIST.find(entry => entry.bonus_ref_name === ref &&
            entry.category.type === 'generic' && entry.category.tier === tier)!;
        return {
            bonusFullName: definition.full_name, bonusRef: ref, category: definition.category,
            bonusValue: scaling.applyItemLevelScalingToBonus(value ?? definition.values.max, itemLv),
            effects: definition.effects, displayFormat: definition.displayFormat, origin: 'random',
        };
    }
    function equipment(sub_type_equip: subTypeEquip, explicitBonus: BonusInItem[] = [], itemLv = 100) {
        return { sub_type_equip, itemLv, explicitBonus, implicitBonus: [] as BonusInItem[], randomImplicitBonus: [] as BonusInItem[] };
    }
    const maxima: [subTypeEquip, number, [BonusRefKeys, BonusTierLv][]][] = [
        ['arma', 15, [['veneno', 3], ['STR', 3], ['INT', 3], ['DEX', 3], ['VIT', 3]]],
        ['armadura', 18, [['robo_vida', 4], ['hp', 3], ['ad', 3], ['daño_critico', 3], ['corta_curacion', 3]]],
        ['casco', 16.2, [['def_hab', 4], ['va', 3], ['veneno', 3], ['daño_critico', 3], ['def_espada', 2]]],
        ['brazalete', 16.2, [['penetracion_habilidad', 4], ['hp', 3], ['medio_humanos', 3], ['sangrado', 3], ['def_espada', 2]]],
        ['collar', 18, [['def_media', 4], ['hp', 3], ['monstruos', 3], ['daño_critico', 3], ['incendio', 3]]],
        ['pendiente', 18, [['def_media', 4], ['STR', 3], ['INT', 3], ['DEX', 3], ['VIT', 3]]],
        ['botas', 16.2, [['vampirismo_hechizo', 4], ['va', 3], ['hp', 3], ['sangrado', 3], ['critico', 2]]],
        ['escudo', 21, [['regen_hp', 4], ['def_hab', 4], ['STR', 3], ['INT', 3], ['DEX', 3]]],
    ];

    it.each(maxima)('permite alcanzar Ancestral en %s con su máximo propio', (slot, max, refs) => {
        const item = equipment(slot, refs.map(([ref, tier]) => bonus(ref, tier)));
        const before = structuredClone(item);
        const rating = service.evaluate(item);
        expect(rating.maxWeight).toBeCloseTo(max);
        expect(rating.percentage).toBeCloseTo(100);
        expect(rating.rarity).toBe('Ancestral');
        expect(item).toEqual(before);
    });

    it.each([
        [0, 'Comun'], [0.001, 'Magico'], [24.99, 'Magico'], [25, 'Raro'],
        [49.99, 'Raro'], [50, 'Epico'], [74.99, 'Epico'], [75, 'Unico'],
        [89.99, 'Unico'], [90, 'Ancestral'], [100, 'Ancestral'],
    ])('clasifica el porcentaje %s como %s', (percentage, rarity) => {
        const item = equipment('escudo', [bonus('regen_hp', 4)]);
        // Aísla los bordes del clasificador del redondeo de los rolls enteros.
        item.explicitBonus[0].bonusValue = (percentage as number) / 100 * 21 / 6 * 50;
        expect(service.evaluate(item).rarity).toBe(rarity);
    });

    it('un bonus perfecto aislado no recibe Ancestral y no utiliza weight guardado', () => {
        const rating = service.evaluate({ ...equipment('escudo', [bonus('regen_hp', 4)]), weight: 999 } as EquipType);
        expect(rating.weight).toBe(6);
        expect(rating.maxWeight).toBe(21);
        expect(rating.rarity).toBe('Raro');
    });

    it.each([1, 100, 110, 200])('ajusta el máximo al itemLv %s y a sus truncamientos', itemLv => {
        const refs: [BonusRefKeys, BonusTierLv][] = [['regen_hp', 4], ['def_hab', 4], ['monstruos', 3], ['medio_humanos', 3], ['corta_curacion', 3]];
        const rating = service.evaluate(equipment('escudo', refs.map(([ref, tier]) => bonus(ref, tier, itemLv)), itemLv));
        expect(rating.percentage).toBeCloseTo(100);
        expect(rating.rarity).toBe('Ancestral');
        if (itemLv === 110) expect(rating.maxWeight).toBeCloseTo(21.66);
    });

    it('excluye referencias implícitas y aleatorias del máximo posible', () => {
        const item = equipment('escudo', [bonus('def_hab', 4), bonus('INT', 3), bonus('DEX', 3), bonus('VIT', 3), bonus('monstruos', 3)]);
        item.implicitBonus = [bonus('regen_hp', 4)];
        item.randomImplicitBonus = [bonus('STR', 3)];
        const rating = service.evaluate(item);
        expect(rating.maxWeight).toBe(18);
        expect(rating.rarity).toBe('Ancestral');
    });

    it('cuenta la penalización de media/habilidad y no supone cinco tier 4 en un arma', () => {
        const rating = service.evaluate(equipment('arma', [bonus('media', 4, 100, 25), bonus('habilidad', 4, 100, -1)]));
        expect(rating.maxWeight).toBe(15);
        expect(rating.weight).toBeCloseTo(2.3);
        expect(rating.rarity).toBe('Magico');
    });

    it('un arma con tres atributos implícitos aleatorios también puede ser Ancestral', () => {
        const item = equipment('arma', [bonus('veneno', 3), bonus('VIT', 3),
            bonus('critico', 2), bonus('retardo', 2), bonus('desmayo', 2)]);
        item.randomImplicitBonus = [bonus('STR', 3), bonus('INT', 3), bonus('DEX', 3)];
        const rating = service.evaluate(item);
        expect(rating.maxWeight).toBeCloseTo(9.6);
        expect(rating.percentage).toBeCloseTo(100);
        expect(rating.rarity).toBe('Ancestral');
    });

    it('ignora bonus 6/7 y corruptos y conserva pesos negativos como Comun', () => {
        const item = equipment('arma', [bonus('media', 4, 100, -10)]);
        item.explicitBonus.push({ ...bonus('hp', 3), category: { type: 'bonus6_7' } });
        item.explicitBonus.push({ ...bonus('hp', 3), category: { type: 'corrupt', sub_type: 'none' } });
        expect(service.evaluate(item)).toMatchObject({ rarity: 'Comun', weight: -1, percentage: 0 });
    });

    it.each([NaN, Infinity, -1, 1.5])('rechaza itemLv inválido %s', itemLv => {
        expect(() => service.evaluate(equipment('arma', [], itemLv))).toThrow('itemLv');
    });

    it('expone el cálculo a través de BonusService con las dependencias de Nest', async () => {
        const module = await Test.createTestingModule({ imports: [BonusModule] }).compile();
        try {
            expect(module.get(BonusService).getItemWeightRating(equipment('arma') as EquipType).rarity).toBe('Comun');
        } finally { await module.close(); }
    });

    describe('BonusService.getItemRarity', () => {
        let module: TestingModule;
        let bonuses: BonusService;
        beforeAll(async () => {
            module = await Test.createTestingModule({ imports: [BonusModule] }).compile();
            bonuses = module.get(BonusService);
        });
        afterAll(async () => { await module.close(); });

        it.each(maxima)('un %s con el 95 %% de su peso máximo recibe Ancestral', (slot, maximum) => {
            const item = { ...equipment(slot), weight: maximum * 0.95 } as EquipType;
            expect(bonuses.getItemRarity(item)).toBe('Ancestral');
        });

        it.each([
            [-1, 'Comun'], [0, 'Comun'], [0.001, 'Magico'], [3.75, 'Raro'],
            [7.5, 'Epico'], [11.25, 'Unico'], [13.49, 'Unico'], [13.5, 'Ancestral'], [15, 'Ancestral'],
        ])('valora el weight %s de un arma como %s', (weight, rarity) => {
            const item = { ...equipment('arma'), weight } as EquipType;
            expect(bonuses.getItemRarity(item)).toBe(rarity);
        });

        it('usa el weight recibido sin modificar ni confiar en la rareza anterior', () => {
            const item = { ...equipment('arma'), weight: 13.5, rarity: 'Comun' } as EquipType;
            const original = structuredClone(item);
            expect(bonuses.getItemRarity(item)).toBe('Ancestral');
            expect(item).toEqual(original);
            // El método de diagnóstico conserva el recálculo desde los bonus.
            expect(bonuses.getItemWeightRating(item).rarity).toBe('Comun');
        });

        it('el mismo weight se compara contra el potencial de cada tipo de equipo', () => {
            expect(bonuses.getItemRarity({ ...equipment('arma'), weight: 13.5 } as EquipType)).toBe('Ancestral');
            expect(bonuses.getItemRarity({ ...equipment('escudo'), weight: 13.5 } as EquipType)).toBe('Epico');
        });

        it.each([NaN, Infinity, -Infinity])('rechaza el weight no finito %s', weight => {
            expect(() => bonuses.getItemRarity({ ...equipment('arma'), weight } as EquipType)).toThrow('finito');
        });

        it('actualiza weight y rarity desde los bonus y conserva la instancia y sus demás datos', () => {
            const refs = maxima[0][2];
            const item = { ...equipment('arma', refs.map(([ref, tier]) => bonus(ref, tier))),
                weight: 999, rarity: 'Comun', id: 'equipment-instance', position: { row: 1, col: 2 },
            } as EquipType & { id: string; position: { row: number; col: number } };
            const before = structuredClone(item);
            const updated = bonuses.updateItemWeightAndRarity(item);
            expect(updated).toBe(item);
            expect(updated.id).toBe('equipment-instance');
            expect(item).toEqual({ ...before, weight: 15, rarity: 'Ancestral' });
        });

        it('recalcula ambos campos al cambiar o quitar los bonus', () => {
            const item = { ...equipment('escudo', [bonus('regen_hp', 4)]), weight: 999, rarity: 'Ancestral' } as EquipType;
            bonuses.updateItemWeightAndRarity(item);
            expect(item).toMatchObject({ weight: 6, rarity: 'Raro' });
            item.explicitBonus = [];
            bonuses.updateItemWeightAndRarity(item);
            expect(item).toMatchObject({ weight: 0, rarity: 'Comun' });
        });

        it('no deja una actualización parcial si falla el cálculo de rareza', () => {
            const item = { ...equipment('arma', [bonus('veneno', 3)], NaN), weight: 10, rarity: 'Raro' } as EquipType;
            const before = structuredClone(item);
            expect(() => bonuses.updateItemWeightAndRarity(item)).toThrow('itemLv');
            expect(item).toEqual(before);
        });
    });
});
