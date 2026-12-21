import type { UpgradeLv } from 'netim2-shared';
import { EquipmentSellPriceService } from './equipment-sell-price.service';

describe('EquipmentSellPriceService', () => {
    const prices = new EquipmentSellPriceService();

    it.each([
        [0, 100], [12.5, 200], [25, 300], [37.5, 600], [50, 900],
        [62.5, 1700], [75, 2500], [82.5, 4750], [90, 7000], [95, 13500], [100, 20000],
    ])('interpola el valor base al %s%%: %i', (percentage, expected) => {
        expect(prices.calculate(0, 0, percentage)).toBe(expected);
    });

    it.each([
        [1, 0, 100, 20400], [50, 0, 100, 40000], [50, 9, 100, 300000],
        [1, 0, 0, 102], [1, 1, 0.1, 118],
    ] as const)('aplica lvReq %i y +%i al %s%% sin truncar factores intermedios', (level, upgrade, percentage, expected) => {
        expect(prices.calculate(level, upgrade, percentage)).toBe(expected);
    });

    it.each([25, 50, 75, 90])('no introduce saltos de precio en el umbral %i', percentage => {
        const below = prices.calculate(0, 0, percentage - 0.000001);
        const boundary = prices.calculate(0, 0, percentage);
        const above = prices.calculate(0, 0, percentage + 0.000001);
        expect(boundary - below).toBeLessThanOrEqual(1);
        expect(above).toBe(boundary);
    });

    it('admite las mejoras especiales +10 y +11 con precios crecientes', () => {
        expect(prices.calculate(0, 10, 100)).toBe(260000);
        expect(prices.calculate(0, 11, 100)).toBe(340000);
    });

    it('limita porcentajes fuera del rango, incluidos equipos que superan el máximo de referencia', () => {
        expect(prices.calculate(0, 0, -10)).toBe(100);
        expect(prices.calculate(0, 0, 150)).toBe(20000);
    });

    it.each([-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER])('rechaza lvReq inválido o precios fuera de rango: %s', level => {
        expect(() => prices.calculate(level, 0, 0)).toThrow();
    });

    it('rechaza mejoras desconocidas y porcentajes no finitos', () => {
        expect(() => prices.calculate(1, 12 as UpgradeLv, 0)).toThrow();
        for (const percentage of [NaN, Infinity, -Infinity]) {
            expect(() => prices.calculate(1, 0, percentage)).toThrow();
        }
    });
});
