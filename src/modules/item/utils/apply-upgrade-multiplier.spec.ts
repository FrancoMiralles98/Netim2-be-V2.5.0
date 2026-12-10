import { Test, TestingModule } from '@nestjs/testing';
import { IdItem } from 'netim2-shared';
import type { UpgradeLv } from 'netim2-shared';
import { SPECIFIC_BASE_STATS } from '../config/scaling/specific-base-stats.config';
import { UPGRADE_MULTIPLIER } from '../config/scaling/upgrade-multiplayer.config';
import { ItemModule } from '../item.module';
import { ItemService } from '../item.service';
import { DinamicStatsCalculatorService } from '../services/implicitScaling/dinamic-stats-calculator.service';
import { SpecificImplicitBonusService } from '../services/implicitScaling/specific-implicit-bonus.service';
import { applyUpgradeMultiplier } from './apply-upgrade-multiplier';

describe('Escalado acumulativo de mejoras', () => {
    let module: TestingModule;
    let items: ItemService;
    const dynamic = new DinamicStatsCalculatorService();
    const specific = new SpecificImplicitBonusService();

    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemModule] }).compile();
        items = module.get(ItemService);
    });
    afterAll(async () => { await module.close(); });

    it.each([
        [0, 15, 18], [1, 18, 21], [2, 21, 24], [3, 24, 28],
        [4, 27, 32], [5, 31, 36], [6, 37, 42], [7, 45, 51],
        [8, 57, 64], [9, 74, 83], [10, 99, 111], [11, 137, 153],
    ])('la espada lvReq 1 a +%i tiene AD y AP de %i–%i', (level, min, max) => {
        expect(dynamic.calculateWeaponImplicit(1, level as UpgradeLv, 'espada', 'ad')).toEqual({ min, max });
        expect(dynamic.calculateWeaponImplicit(1, level as UpgradeLv, 'espada', 'ap')).toEqual({ min, max });
    });

    it('redondea el valor base y cada mejora antes de aplicar la siguiente', () => {
        expect(applyUpgradeMultiplier(31.75, 0)).toBe(32);
        expect(applyUpgradeMultiplier(31.75, 1)).toBe(37);
        expect(applyUpgradeMultiplier(31.75, 2)).toBe(43);
        expect(applyUpgradeMultiplier(31.75, 9)).toBe(147);
    });

    it('aplica la misma progresión a la defensa de armaduras', () => {
        expect(dynamic.calculateArmorImplicit(1, 0, 'armadura', 'def')).toBe(9);
        expect(dynamic.calculateArmorImplicit(1, 9, 'armadura', 'def')).toBe(44);
    });

    it('los rangos y valores específicos usan el mismo cálculo acumulativo', () => {
        const previous = SPECIFIC_BASE_STATS[IdItem.ESPADA];
        try {
            SPECIFIC_BASE_STATS[IdItem.ESPADA] = {
                ad: { min: { base: 7, perLv: 2.05, power: 1.05 }, max: { base: 29, perLv: 2.75, power: 1.04 } },
                def: { base: 7, perLv: 2.05, power: 1.05 },
            };
            expect(specific.calculateSpecificBonus(IdItem.ESPADA, 9, 'ad', 1)).toEqual({ min: 44, max: 147 });
            expect(specific.calculateSpecificBonus(IdItem.ESPADA, 9, 'def', 1)).toBe(44);
        } finally {
            if (previous === undefined) delete SPECIFIC_BASE_STATS[IdItem.ESPADA];
            else SPECIFIC_BASE_STATS[IdItem.ESPADA] = previous;
        }
    });

    it('recalcular o bajar y volver a subir no multiplica dos veces los valores ya calculados', () => {
        const [base] = items.getItems({ items: [{ idItem: IdItem.ESPADA, upgradeLv: 8 }] });
        if (base.type !== 'equip') throw new Error('Fixture inválido');
        const before = structuredClone(base);
        const upgraded = items.getUpdatedEquipmentItem({ ...base, upgradeLv: 9 });
        expect(upgraded.implicitBonus.find(bonus => bonus.bonusRef === 'ad')?.bonusValue).toEqual({ min: 74, max: 83 });
        expect(items.getUpdatedEquipmentItem(upgraded)).toEqual(upgraded);
        const downgraded = items.getUpdatedEquipmentItem({ ...upgraded, upgradeLv: 7 });
        const restored = items.getUpdatedEquipmentItem({ ...downgraded, upgradeLv: 9 });
        expect(restored.implicitBonus).toEqual(upgraded.implicitBonus);
        expect(base).toEqual(before);
    });

    it.each([-1, 1.5, 12, NaN])('rechaza el nivel inválido %s', level => {
        expect(() => applyUpgradeMultiplier(32, level as UpgradeLv)).toThrow();
    });

    it('rechaza una progresión si falta un multiplicador intermedio', () => {
        const multipliers: Partial<Record<UpgradeLv, number>> = UPGRADE_MULTIPLIER;
        const previous = multipliers[3];
        try {
            delete multipliers[3];
            expect(() => applyUpgradeMultiplier(32, 9)).toThrow('upgrade +3');
        } finally { multipliers[3] = previous; }
    });
});
