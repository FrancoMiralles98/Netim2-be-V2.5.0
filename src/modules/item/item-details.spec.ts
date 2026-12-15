import { BadRequestException, INestApplication, NotFoundException, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { GetItemsRequest, IdItemList, UpgradeLv } from 'netim2-shared';
import { IdItem } from 'netim2-shared';
import request = require('supertest');
import { ITEM_LIST } from './const/items.const';
import { ItemModule } from './item.module';
import { ItemService } from './item.service';
import { CAÑA_LIST } from './const/miscs/caña/caña-list.const';
import { ConfiguredItemBonusCalculatorService } from './services/implicitScaling/configured-item-bonus-calculator.service';
import { isPiedraItem } from './types/item-type-guard.type';
import { ItemRewardService } from '../shared/services/item-reward.service';
import type { RewardOptions } from 'netim2-shared';

describe('Item details', () => {
    let app: INestApplication;
    let service: ItemService;
    beforeAll(async () => {
        const module = await Test.createTestingModule({ imports: [ItemModule] }).compile();
        service = module.get(ItemService);
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
        await app.init();
    });
    afterAll(async () => { await app?.close(); });

    it('does not classify fishing rods with upgradeLv as stones', () => {
        for (const rod of CAÑA_LIST) expect(isPiedraItem(rod)).toBe(false);
        const stone = ITEM_LIST.find(item => item.type === 'utility' && item.type_utility === 'piedra');
        if (!stone) throw new Error('Missing stone fixture');
        expect(isPiedraItem(stone)).toBe(true);
    });

    it('hydrates inventory fishing rods without calculating implicits and preserves their progression', () => {
        const calculator = app.get(ConfiguredItemBonusCalculatorService);
        const calculation = jest.spyOn(calculator, 'getConfiguredImplicitStats');
        try {
            for (const rod of CAÑA_LIST) {
                const saved = { ...structuredClone(rod), id: `rod-${rod.idItem}`, cantidad: 1,
                    position: { row: 0, col: 0 }, exp: 42, expOfLv: 100, upgradeLv: 3, pescaSkill: 20 };
                const before = structuredClone(saved);
                expect(service.getUpdatedInventoryItem(saved)).toMatchObject({
                    id: saved.id, idItem: rod.idItem, type_utility: 'caña', exp: 42, expOfLv: 100,
                    upgradeLv: 3, pescaSkill: 20, position: saved.position,
                });
                expect(saved).toEqual(before);
            }
            expect(calculation).not.toHaveBeenCalled();
        } finally {
            calculation.mockRestore();
        }
    });

    it('preserves request order, applies upgrade zero and quantity, and recalculates real weapon bonuses', () => {
        const result = service.getItems({ items: [
            { idItem: IdItem.ESPADA, upgradeLv: 3 },
            { idItem: IdItem.POCION_ROJA_P, quantity: 10 },
            { idItem: IdItem.ESPADA, upgradeLv: 0 },
        ] });
        expect(result.map(item => item.idItem)).toEqual([IdItem.ESPADA, IdItem.POCION_ROJA_P, IdItem.ESPADA]);
        expect(result[0]).toMatchObject({ type: 'equip', upgradeLv: 3 });
        expect(result[1]).toMatchObject({ type: 'utility', cantidad: 10 });
        expect(result[2]).toMatchObject({ type: 'equip', upgradeLv: 0 });
        if (result[0].type === 'equip' && result[2].type === 'equip') {
            expect(result[0].implicitBonus.length).toBeGreaterThan(0);
            expect(result[0].implicitBonus).not.toEqual(result[2].implicitBonus);
        }
    });

    it('hidrata precio, rareza y mejora desde el equipo real sin conservar precios antiguos ni mutar la entrada', () => {
        const base = service.getItems({ items: [{ idItem: IdItem.ESPADA }] })[0];
        if (base.type !== 'equip') throw new Error('Equipo de prueba inválido');
        const saved = { ...base, id: 'sword', position: { row: 0, col: 0 }, upgradeLv: 3 as const,
            rarity: 'Ancestral' as const, price: 999999, weight: 999, maxWeight: 999 };
        const before = structuredClone(saved);
        expect(service.getUpdatedInventoryItem(saved)).toMatchObject({ price: 174, rarity: 'Comun', weight: 0, maxWeight: 21, upgradeLv: 3 });
        const hydrated = service.getUpdatedEquipmentItem(saved);
        expect(hydrated).toMatchObject({ price: 174, rarity: 'Comun', upgradeLv: 3 });
        expect(service.getUpdatedEquipmentItem(hydrated)).toEqual(hydrated);
        expect(saved).toEqual(before);
    });

    it('keeps catalog defaults and returns independent copies without mutating the request or catalog', () => {
        const catalog = structuredClone(ITEM_LIST);
        const input = { items: [{ idItem: IdItem.POCION_ROJA_P }, { idItem: IdItem.POCION_ROJA_P }] };
        const original = structuredClone(input);
        const result = service.getItems(input);
        expect(result[0]).toMatchObject(ITEM_LIST.find(item => item.idItem === IdItem.POCION_ROJA_P)!);
        result[0].name = 'changed';
        expect(result[1].name).not.toBe('changed');
        expect(input).toEqual(original);
        expect(ITEM_LIST).toEqual(catalog);
        expect(service.getItems({ items: [] })).toEqual([]);
    });

    it('supports the upgrade limit of a stone and rejects improvements beyond its own maximum', () => {
        const stone = ITEM_LIST.find(item => item.type === 'utility' && item.type_utility === 'piedra');
        if (!stone || stone.type !== 'utility' || stone.type_utility !== 'piedra') throw new Error('Missing stone fixture');
        expect(service.getItems({ items: [{ idItem: stone.idItem, upgradeLv: stone.upgradeMax as UpgradeLv }] })[0])
            .toMatchObject({ upgradeLv: stone.upgradeMax });
        expect(() => service.getItems({ items: [{ idItem: stone.idItem, upgradeLv: (stone.upgradeMax + 1) as UpgradeLv }] }))
            .toThrow(BadRequestException);
    });

    it('rejects upgrades on non-upgradeable items and quantities on equipment', () => {
        for (const query of [
            { idItem: IdItem.POCION_ROJA_P, upgradeLv: 0 },
            { idItem: IdItem.ESPADA, quantity: 1 },
        ] as GetItemsRequest['items']) {
            expect(() => service.getItems({ items: [query] })).toThrow(BadRequestException);
        }
    });

    it('admite cantidades para la poción roja M, actualmente de tipo normal', () => {
        expect(service.getItems({ items: [{ idItem: IdItem.POCION_ROJA_M, quantity: 2 }] })[0])
            .toMatchObject({ potionType: 'normal', cantidad: 2 });
    });

    it.each([0, -1, 1.5, Infinity, NaN, 201])('rejects invalid or excessive quantities %s', quantity => {
        expect(() => service.getItems({ items: [{ idItem: IdItem.POCION_ROJA_P, quantity }] })).toThrow(BadRequestException);
    });

    it.each([-1, 1.5, Infinity, NaN, 99])('rejects invalid or excessive upgrades %s', upgradeLv => {
        expect(() => service.getItems({ items: [{ idItem: IdItem.ESPADA, upgradeLv: upgradeLv as UpgradeLv }] })).toThrow(BadRequestException);
    });

    it('rejects malformed requests and missing catalog items', () => {
        expect(() => service.getItems({ items: [{ idItem: -999 as IdItemList }] })).toThrow(NotFoundException);
        for (const invalid of [null, {}, { items: null }, { items: [null] }, { items: [{ idItem: '100' }] }]) {
            expect(() => service.getItems(invalid as unknown as GetItemsRequest)).toThrow(BadRequestException);
        }
    });

    it('exposes the typed response and validates nested query DTOs', async () => {
        const response = await request(app.getHttpServer()).post('/item/details')
            .send({ items: [{ idItem: IdItem.POCION_ROJA_P, quantity: 2, name: 'forged' }] }).expect(200);
        expect(response.body.data).toEqual([expect.objectContaining({ idItem: IdItem.POCION_ROJA_P, cantidad: 2 })]);
        expect(response.body.data[0].name).not.toBe('forged');
        for (const body of [{}, { items: [{ idItem: '100' }] }, { items: [{ idItem: IdItem.ESPADA, upgradeLv: 1.5 }] },
            { items: [{ idItem: IdItem.POCION_ROJA_P, quantity: 0 }] }]) {
            await request(app.getHttpServer()).post('/item/details').send(body).expect(400);
        }
    });

    it('resuelve RewardOptions en HTTP igual que al entregar equipo, piedras y utilidades', async () => {
        const queries: { idItem: IdItemList; rewardOptions: RewardOptions }[] = [
            { idItem: IdItem.ESPADA, rewardOptions: { type: 'equip', superficial: {
                itemLv: 110, upgradeLv: 3, slot: 2, especial: true, forge: { durability: 2 },
            }, bonus: { explicitBonus: [] } } },
            { idItem: IdItem.PIEDRA_DE_IRA, rewardOptions: { type: 'piedra', upgradeLv: 3 } },
            { idItem: IdItem.POCION_ROJA_P, rewardOptions: { type: 'generic_utility', cantidad: 20 } },
        ];
        const catalog = structuredClone(ITEM_LIST);
        const before = structuredClone(queries);
        const rewards = app.get(ItemRewardService);
        const expected = queries.map(query => rewards.apply(
            service.getCoreItemInfoByIdItem(query.idItem), query.rewardOptions,
        ));
        const response = await request(app.getHttpServer()).post('/item/details')
            .send({ items: queries }).expect(200);
        expect(response.body.data).toEqual(JSON.parse(JSON.stringify(expected)));
        expect(response.body.data[0]).toMatchObject({ itemLv: 110, upgradeLv: 3, slot: 2 });
        expect(response.body.data[2]).toMatchObject({ cantidad: 20 });
        expect(queries).toEqual(before);
        expect(ITEM_LIST).toEqual(catalog);
    });

    it('rechaza opciones incompatibles, inválidas o mezcladas con parámetros anteriores', async () => {
        for (const query of [
            { idItem: IdItem.ESPADA, rewardOptions: { type: 'generic_utility', cantidad: 2 } },
            { idItem: IdItem.ESPADA, rewardOptions: { type: 'equip', superficial: { itemLv: -1 } } },
            { idItem: IdItem.POCION_ROJA_P, rewardOptions: { type: 'generic_utility', cantidad: 201 } },
            { idItem: IdItem.ESPADA, upgradeLv: 2, rewardOptions: { type: 'equip' } },
            { idItem: IdItem.ESPADA, rewardOptions: [] },
            { idItem: IdItem.ESPADA, rewardOptions: { type: 'invalid' } },
        ]) {
            await request(app.getHttpServer()).post('/item/details').send({ items: [query] }).expect(400);
        }
    });
});
