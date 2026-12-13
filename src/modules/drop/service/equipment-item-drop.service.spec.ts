import type { EquipType } from 'netim2-shared';
import type { ItemBonusQuality } from 'netim2-shared/dist/bonus/item-bonus-quaility.type';
import { BonusService } from '../../bonus/bonus.service';
import { ESPADA_LIST } from '../../item/const/equip/weapons/espada-list.const';
import { ItemService } from '../../item/item.service';
import { MobModel } from '../../mob/schema/mob.schema';
import { RngService } from '../../shared/services/rng.service';
import { EQUIP_STONE_SLOTS_CHANCE_CONFIG } from '../config/equip/equip-stone-slots-chance.config';
import { EquipItemDropService } from './equipment-item-drop.service';

describe('EquipItemDropService stone slots', () => {
    const rng = new RngService();
    const items = { generateRandomImplicitBonus: jest.fn(() => []) };
    const bonuses = { generatorBonus: jest.fn(() => []), updateItemWeightAndRarity: jest.fn(item => item) };
    const service = new EquipItemDropService(rng, bonuses as unknown as BonusService, items as unknown as ItemService);
    const mob = { enemie_type: 'mob', dificultad: 1 } as MobModel;

    afterEach(() => { jest.restoreAllMocks(); jest.clearAllMocks(); });
    function prepare(quality: ItemBonusQuality, maxSlots = 3) {
        const item: EquipType = { ...structuredClone(ESPADA_LIST[0]), maxSlots };
        // Las primeras dos selecciones resuelven calidad y cantidad de bonus;
        // la tercera utiliza el RNG real para la cantidad de slots.
        const select = jest.spyOn(rng, 'pickWeightedResult').mockReturnValueOnce(quality).mockReturnValueOnce('0');
        return { item, select };
    }

    const rolls = (Object.keys(EQUIP_STONE_SLOTS_CHANCE_CONFIG) as ItemBonusQuality[]).flatMap(quality => {
        let cumulative = 0;
        return Object.entries(EQUIP_STONE_SLOTS_CHANCE_CONFIG[quality]).map(([slots, weight]) => {
            cumulative += weight;
            return [quality, Number(slots), cumulative] as const;
        });
    });
    it.each(rolls)('asigna %s, %i slots con la tirada %i', (quality, expectedSlots, roll) => {
        const { item, select } = prepare(quality);
        jest.spyOn(rng, 'randomNumberInRange').mockReturnValue(roll);
        const result = service.generateFinalItem(item, mob, 0);
        expect(result.slot).toBe(expectedSlots);
        expect(result.maxSlots).toBe(3);
        expect(select).toHaveBeenNthCalledWith(3, EQUIP_STONE_SLOTS_CHANCE_CONFIG[quality]);
    });

    it.each([0, 1, 2, 3])('respeta maxSlots %i y puede alcanzar ese máximo', maxSlots => {
        const { item, select } = prepare('normal', maxSlots);
        jest.spyOn(rng, 'randomNumberInRange').mockImplementation((_min, max) => max!);
        expect(service.generateFinalItem(item, mob, 100).slot).toBe(maxSlots);
        if (maxSlots === 0) expect(select).toHaveBeenCalledTimes(2);
        else expect(Object.keys(select.mock.calls[2][0])).toEqual(
            Array.from({ length: maxSlots + 1 }, (_, index) => String(index)));
    });

    it.each([-1, 1.5, NaN, Infinity])('rechaza maxSlots inválido %s antes de generar bonus', maxSlots => {
        const { item } = prepare('normal', maxSlots);
        expect(() => service.generateFinalItem(item, mob, 0)).toThrow('maxSlots');
        expect(bonuses.generatorBonus).not.toHaveBeenCalled();
    });

    it('rechaza máximos sin probabilidades configuradas en lugar de ignorar slots posibles', () => {
        const { item } = prepare('normal', 4);
        expect(() => service.generateFinalItem(item, mob, 0)).toThrow('probabilidad');
    });
});
