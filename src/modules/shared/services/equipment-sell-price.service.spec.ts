import type { ItemWeightRarity, UpgradeLv } from 'netim2-shared';
import { EquipmentSellPriceService } from './equipment-sell-price.service';

describe('EquipmentSellPriceService', () => {
    const prices = new EquipmentSellPriceService();

    it.each([
        [1, 0, 'Comun', 120],
        [1, 3, 'Magico', 200],
        [1, 9, 'Ancestral', 2112],
        [20, 0, 'Comun', 1082],
        [20, 5, 'Raro', 3031],
        [20, 9, 'Ancestral', 19053],
    ] as const)('calcula lvReq %i, +%i, %s sin truncar factores intermedios', (level, upgrade, rarity, expected) => {
        expect(prices.calculate(level, upgrade, rarity)).toBe(expected);
    });

    it('admite las mejoras especiales +10 y +11 con precios crecientes', () => {
        expect(prices.calculate(1, 10, 'Comun')).toBe(792);
        expect(prices.calculate(1, 11, 'Comun')).toBe(948);
    });

    it.each([-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER])('rechaza lvReq inválido o precios fuera de rango: %s', level => {
        expect(() => prices.calculate(level, 0, 'Comun')).toThrow();
    });

    it('rechaza mejoras y rarezas desconocidas', () => {
        expect(() => prices.calculate(1, 12 as UpgradeLv, 'Comun')).toThrow();
        expect(() => prices.calculate(1, 0, 'incorrecta' as ItemWeightRarity)).toThrow();
    });
});
