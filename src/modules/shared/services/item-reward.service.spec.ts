import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { IdItem } from 'netim2-shared';
import type { BonusInItem, EquipRewardOptions, RewardOptions } from 'netim2-shared';
import { BONUS_LIST } from '../../bonus/const/bonus-list.cons';
import { ItemService } from '../../item/item.service';
import { ITEM_LIST } from '../../item/const/items.const';
import { ItemRewardModule } from '../item-reward.module';
import { ItemRewardService } from './item-reward.service';

describe('ItemRewardService', () => {
    let module: TestingModule;
    let service: ItemRewardService;
    let items: ItemService;
    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemRewardModule] }).compile();
        service = module.get(ItemRewardService);
        items = module.get(ItemService);
    });
    afterAll(async () => { await module.close(); });

    function sword() {
        const item = items.getCoreItemInfoByIdItem(IdItem.ESPADA);
        if (item.type !== 'equip') throw new Error('Equipo de prueba inválido');
        return item;
    }
    function stone() {
        const item = items.getCoreItemInfoByIdItem(IdItem.PIEDRA_DE_IRA);
        if (item.type !== 'utility' || item.type_utility !== 'piedra') throw new Error('Piedra de prueba inválida');
        return item;
    }
    function bonus(): BonusInItem {
        const definition = BONUS_LIST.find(entry => entry.bonus_ref_name === 'veneno' &&
            entry.category.type === 'generic')!;
        return { bonusFullName: definition.full_name, bonusRef: definition.bonus_ref_name,
            category: definition.category, bonusValue: 15, effects: definition.effects,
            displayFormat: definition.displayFormat, origin: 'configured' };
    }

    it('aplica opciones completas, recalcula implícitos por mejora y actualiza weight y rarity sobre una copia', () => {
        const item = { ...sword(), id: 'instance', position: { row: 2, col: 1 }, weight: 999 };
        const original = structuredClone(item);
        const catalog = structuredClone(ITEM_LIST);
        const options: EquipRewardOptions = { type: 'equip', superficial: {
            itemLv: 110, upgradeLv: 3, slot: 3, especial: true, forge: { durability: 2 },
        }, bonus: { explicitBonus: [bonus()] } };
        const originalOptions = structuredClone(options);
        const result = service.apply(item, options);
        expect(result).toMatchObject({ id: 'instance', position: item.position, itemLv: 110,
            upgradeLv: 3, slot: 3, especial: true, forge: { durability: 2 }, weight: 3, rarity: 'Magico' });
        expect(result.implicitBonus).not.toEqual(original.implicitBonus);
        expect(result.explicitBonus).toEqual(options.bonus!.explicitBonus);
        expect(item).toEqual(original);
        expect(options).toEqual(originalOptions);
        expect(ITEM_LIST).toEqual(catalog);
    });

    it('cambiar solo itemLv permite superar 100 y conserva los valores de todos los bonus', () => {
        const item = sword();
        item.explicitBonus = [bonus()];
        const result = service.apply(item, { type: 'equip', superficial: { itemLv: 200 } });
        expect(result.itemLv).toBe(200);
        expect(result.explicitBonus).toEqual(item.explicitBonus);
        expect(result.implicitBonus).toEqual(item.implicitBonus);
        expect(result.randomImplicitBonus).toEqual(item.randomImplicitBonus);
        expect(result.weight).toBe(3);
    });

    it('actualiza los bonus de una piedra al modificar su upgradeLv', () => {
        const item = stone();
        const before = structuredClone(item);
        const result = service.apply(item, { type: 'piedra', upgradeLv: 3 });
        expect(result.upgradeLv).toBe(3);
        expect(result.implicitBonus).not.toEqual(before.implicitBonus);
        expect(item).toEqual(before);
    });

    it('ajusta cantidad de utilidades sin modificar la entrada y sin añadir rareza', () => {
        const item = items.getCoreItemInfoByIdItem(IdItem.POCION_ROJA_P);
        const before = structuredClone(item);
        const result = service.apply(item, { type: 'generic_utility', cantidad: 20 });
        expect(result).toMatchObject({ cantidad: 20 });
        expect(result).not.toHaveProperty('rarity');
        expect(item).toEqual(before);
    });

    it('sin opciones devuelve una copia y actualiza los metadatos del equipo', () => {
        const item = sword();
        item.weight = 999;
        item.rarity = 'Ancestral';
        const result = service.apply(item);
        expect(result).not.toBe(item);
        expect(result).toMatchObject({ weight: 0, rarity: 'Comun' });
        expect(item.weight).toBe(999);
    });

    it.each([
        { slot: 4 }, { slot: -1 }, { upgradeLv: 10 }, { upgradeLv: -1 },
        { itemLv: 0 }, { itemLv: NaN }, { slot: 1.5 }, { forge: { durability: 4 } },
    ])('rechaza límites superficiales inválidos %o sin mutar el ítem', superficial => {
        const item = sword();
        const before = structuredClone(item);
        expect(() => service.apply(item, { type: 'equip', superficial } as EquipRewardOptions)).toThrow(BadRequestException);
        expect(item).toEqual(before);
    });

    it.each([
        ['explicitBonus', 6], ['bonus6_7', 3], ['corruptExplicitBonus', 4], ['randomImplicitBonus', 4],
    ] as const)('rechaza %s con %i entradas', (field, count) => {
        const item = sword();
        const before = structuredClone(item);
        expect(() => service.apply(item, { type: 'equip', bonus: {
            [field]: Array.from({ length: count }, () => bonus()),
        } })).toThrow(BadRequestException);
        expect(item).toEqual(before);
    });

    it('rechaza cantidades inválidas y mejoras de piedra superiores a upgradeMax', () => {
        const item = items.getCoreItemInfoByIdItem(IdItem.POCION_ROJA_P);
        for (const cantidad of [0, -1, 0.5, 201, Infinity]) {
            expect(() => service.apply(item, { type: 'generic_utility', cantidad })).toThrow(BadRequestException);
        }
        const piedra = stone();
        const invalidOptions = { type: 'piedra', upgradeLv: piedra.upgradeMax + 1 } as RewardOptions;
        expect(() => service.apply(piedra, invalidOptions)).toThrow(BadRequestException);
    });

    it('rechaza familias de opciones incompatibles con el ítem', () => {
        const options: RewardOptions[] = [{ type: 'generic_utility', cantidad: 1 }, { type: 'piedra', upgradeLv: 1 }];
        for (const option of options) expect(() => service.apply(sword(), option)).toThrow(BadRequestException);
        expect(() => service.apply(items.getCoreItemInfoByIdItem(IdItem.POCION_ROJA_P), { type: 'equip' })).toThrow(BadRequestException);
    });

    it('valida cantidad de piedras y no permite reducir slot por debajo de las piedras colocadas', () => {
        const item = sword();
        item.slot = 1;
        item.piedras = [{ id: 'stone', idItem: IdItem.PIEDRA_DE_IRA, name: 'Piedra', upgradeLv: 0,
            implicitBonus: [], corruptExplicitBonus: [] }];
        expect(service.apply(item, { type: 'equip', piedras: item.piedras }).piedras).toEqual(item.piedras);
        expect(() => service.apply(item, { type: 'equip', superficial: { slot: 0 } })).toThrow(BadRequestException);
        expect(() => service.apply(item, { type: 'equip', piedras: [...item.piedras, ...item.piedras] })).toThrow(BadRequestException);
    });
});
