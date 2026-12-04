import { BonusRefKeys } from 'netim2-shared';
import { BONUS_LIST } from '../../bonus/const/bonus-list.cons';
import { BonusSharedService } from './bonus-shared.service';

describe('BonusSharedService', () => {
    const service = new BonusSharedService();

    it('returns the current contract with the supplied value and origin', () => {
        const definition = BONUS_LIST.find(bonus => bonus.bonus_ref_name === 'hp' && bonus.category.type === 'generic')!;
        const result = service.transformToBonusInItem('hp', 100, 'random');
        expect(result).toEqual({
            bonusFullName: definition.full_name, bonusRef: 'hp', bonusValue: 100,
            category: definition.category, effects: definition.effects, origin: 'random', displayFormat: definition.displayFormat,
        });
        expect(result).not.toHaveProperty('bonusValueType');
    });

    it('preserves damage ranges and isolates category/effects from catalog objects', () => {
        const definition = BONUS_LIST.find(bonus => bonus.bonus_ref_name === 'ad' && bonus.category.type === 'generic')!;
        const result = service.transformToBonusInItem('ad', { min: 10, max: 20 }, 'configured');
        expect(result.bonusValue).toEqual({ min: 10, max: 20 });
        expect(result.origin).toBe('configured');
        expect(result.category).toEqual(definition.category);
        expect(result.category).not.toBe(definition.category);
        expect(result.effects).toEqual(definition.effects);
        expect(result.effects).not.toBe(definition.effects);
    });

    it('rejects references absent from the catalog', () => {
        expect(() => service.transformToBonusInItem('missing' as BonusRefKeys, 1, 'configured'))
            .toThrow('No se encuentra la informacion del bonus ref: missing');
    });

    it.each(['STR', 'hp', 'va'] as const)('prefiere generic para %s sin depender del orden', ref => {
        expect(service.transformToBonusInItem(ref, 1, 'configured').category.type).toBe('generic');
        expect(service.transformToBonusInItem(ref, 1, 'configured', 'bonus6_7').category.type).toBe('bonus6_7');
    });

    it('no sustituye una categoría solicitada por otra', () => {
        expect(() => service.transformToBonusInItem('hp', 1, 'random', 'corrupt'))
            .toThrow('No se encuentra la informacion');
    });

    it('conserva una definición única sin variante genérica', () => {
        expect(service.transformToBonusInItem('ap', 10, 'configured').category.type).toBe('bonus6_7');
    });

    it('rechaza definiciones ambiguas en vez de tomar la primera', () => {
        const definition = BONUS_LIST.find(bonus => bonus.bonus_ref_name === 'hp' && bonus.category.type === 'generic')!;
        BONUS_LIST.push(structuredClone(definition));
        try {
            expect(() => service.transformToBonusInItem('hp', 1, 'configured')).toThrow('ambigua');
        } finally { BONUS_LIST.pop(); }
    });
});
