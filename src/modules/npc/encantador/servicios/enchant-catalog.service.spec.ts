import { BadRequestException } from '@nestjs/common';
import type { BonusTierLv, subTypeEquip } from 'netim2-shared';
import { BONUS_LIST } from '../../../bonus/const/bonus-list.cons';
import { ENCHANT_EQUIPMENT_TYPES } from '../config/enchant.config';
import { EnchantCatalogService } from './enchant-catalog.service';

describe('EnchantCatalogService', () => {
    const service = new EnchantCatalogService();

    it.each(ENCHANT_EQUIPMENT_TYPES)('devuelve todas las definiciones válidas de %s, agrupadas sin corruptos', subTypeEquip => {
        const result = service.getBonuses({ subTypeEquip });
        expect(result.subTypeEquip).toBe(subTypeEquip);
        expect(Object.keys(result.tiers)).toEqual(['1', '2', '3', '4']);
        for (const tier of [1, 2, 3, 4] as BonusTierLv[]) {
            expect(result.tiers[tier]).toEqual(BONUS_LIST.filter(bonus => bonus.valid.includes(subTypeEquip) &&
                bonus.category.type === 'generic' && bonus.category.tier === tier));
        }
        expect(result.bonus6_7).toEqual(BONUS_LIST.filter(bonus =>
            bonus.valid.includes(subTypeEquip) && bonus.category.type === 'bonus6_7'));
        expect([...Object.values(result.tiers).flat(), ...result.bonus6_7].some(bonus =>
            (bonus.category.type as string) === 'corrupt')).toBe(false);
    });

    it('incluye media y habilidad sin filtrar por espacios disponibles', () => {
        expect(service.getBonuses({ subTypeEquip: 'arma' }).tiers[4].map(bonus => bonus.bonus_ref_name))
            .toEqual(['media', 'habilidad']);
    });

    it('devuelve copias profundas de bonus, rangos, efectos y validez', () => {
        const before = structuredClone(BONUS_LIST);
        const result = service.getBonuses({ subTypeEquip: 'arma' });
        result.tiers[1][0].values.max = -999;
        result.tiers[1][0].valid.splice(0);
        result.tiers[1][0].effects = { type: 'stat_modifiers', operation: 'flat', target: ['general.hp'] };
        result.bonus6_7[0].values.min = -999;
        result.tiers[4].splice(0);
        expect(BONUS_LIST).toEqual(before);
        expect(service.getBonuses({ subTypeEquip: 'arma' }).tiers[1][0].values.max).not.toBe(-999);
    });

    it.each(['', 'espada', 'ARMADURA', '__proto__', undefined, null, 1, ['arma']])('rechaza el tipo inválido %s fuera de HTTP', value => {
        expect(() => service.getBonuses({ subTypeEquip: value as subTypeEquip })).toThrow(BadRequestException);
    });
});
