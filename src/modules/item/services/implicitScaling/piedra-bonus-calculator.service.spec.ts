import { Test, TestingModule } from '@nestjs/testing';
import type { IdItemList, UpgradeLv } from 'netim2-shared';
import { ItemModule } from '../../item.module';
import { ITEM_SCALING_CONST } from '../../const/scaling/item-scaling.const';
import { ConfiguredItemBonusCalculatorService } from './configured-item-bonus-calculator.service';
import { PiedraBonusCalculatorService } from './piedra-bonus-calculator.service';
import { PIEDRA_PATTERN_SCALE_CONFIG } from '../../config/scaling/piedra-pattern-scale.config';
import type { CoreImplicitItem } from '../../types/const/scaling/core-equip-item.type';

describe('Implícitos por patrón de piedras', () => {
    const calculator = new PiedraBonusCalculatorService();
    let module: TestingModule;
    let configured: ConfiguredItemBonusCalculatorService;
    const fixtureId = 999998 as IdItemList;
    const fixture: CoreImplicitItem = {
        idItems: [fixtureId],
        implicitBonus: [{ type: 'piedra', bonusRefKey: 'va', origin: 'configured', patternScale: 'piedra_scale_to_10' }],
    };

    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemModule] }).compile();
        configured = module.get(ConfiguredItemBonusCalculatorService);
        ITEM_SCALING_CONST.push(fixture);
    });
    afterAll(async () => {
        const index = ITEM_SCALING_CONST.indexOf(fixture);
        if (index >= 0) ITEM_SCALING_CONST.splice(index, 1);
        await module.close();
    });

    it.each([1, 2, 3, 5, 7, 10, 12, 14].map((value, upgrade) => [upgrade, value]))(
        'calcula +%i con valor %i, incluyendo los niveles especiales', (upgrade, value) => {
            expect(calculator.calculatePiedraBonus(upgrade, 'piedra_scale_to_10')).toBe(value);
            expect(configured.getConfiguredImplicitStats(fixtureId, upgrade as UpgradeLv)[0].bonusValue).toBe(value);
        },
    );

    it.each(Object.entries(PIEDRA_PATTERN_SCALE_CONFIG))(
        '%s alcanza su objetivo en +5 y sigue creciendo en +6/+7', (name, values) => {
            const target = Number(name.split('_').at(-1));
            expect(values[5]).toBe(target);
            expect(values[6]).toBeGreaterThan(target);
            expect(values[7]).toBeGreaterThan(values[6]);
            expect(values[6]).toBe(Math.round(target * 120 / 100));
            expect(values[7]).toBe(Math.round(target * 140 / 100));
            const steps = Object.values(values);
            let previousGain = 0;
            // Los saltos especiales son moderados; el crecimiento acelerado se limita a +0..+5.
            for (let i = 1; i <= 5; i++) {
                const gain = steps[i] - steps[i - 1];
                expect(gain).toBeGreaterThanOrEqual(previousGain);
                previousGain = gain;
            }
        },
    );

    it.each([-1, 0.5, 8, 9, NaN, Infinity])('rechaza la mejora inválida %s', upgrade => {
        expect(() => calculator.calculatePiedraBonus(upgrade, 'piedra_scale_to_10')).toThrow();
    });

    it('aplica el multiplicador y el signo al construir BonusInItem, incluido el multiplicador cero', () => {
        const idItem = 999999 as IdItemList;
        const implicit = {
            type: 'piedra' as const, bonusRefKey: 'va' as const, origin: 'configured' as const,
            patternScale: 'piedra_scale_to_10' as const, sign: 'negative' as const, multiplicateValue: 3,
        };
        const entry = { idItems: [idItem], implicitBonus: [implicit] };
        ITEM_SCALING_CONST.push(entry);
        try {
            expect(configured.getConfiguredImplicitStats(idItem, 7)[0]).toMatchObject({
                bonusRef: 'va', bonusValue: -42, origin: 'configured',
            });
            implicit.multiplicateValue = 0;
            expect(configured.getConfiguredImplicitStats(idItem, 7)[0].bonusValue).toBeCloseTo(0);
        } finally {
            ITEM_SCALING_CONST.splice(ITEM_SCALING_CONST.indexOf(entry), 1);
        }
    });
});
