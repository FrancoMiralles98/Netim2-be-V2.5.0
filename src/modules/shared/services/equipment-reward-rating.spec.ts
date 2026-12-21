import { Test, TestingModule } from '@nestjs/testing';
import { IdItem, type BonusInItem, type EquipRewardOptions, type EquipType } from 'netim2-shared';
import { BonusService } from '../../bonus/bonus.service';
import { BONUS_LIST } from '../../bonus/const/bonus-list.cons';
import { GENERAL_CHARACTER } from '../../character/const/general-character.const';
import { GENERAL_CHARACTER_STATS } from '../../character/const/characterProps/base-character-stats.const';
import { CharacterMapper } from '../../character/mapper/character-mapper';
import { CharacterBuffService } from '../../character/services/item-use/character-buff.service';
import { CharacterChestService } from '../../character/services/item-use/character-chest.service';
import { DropModule } from '../../drop/drop.module';
import { ItemDropService } from '../../drop/service/item-drop.service';
import { CHEST_LIST } from '../../item/const/miscs/chest/chest-list.const';
import { ItemService } from '../../item/item.service';
import { MissionRewardService } from '../../misiones/services/mission-reward.service';
import { MobModel } from '../../mob/schema/mob.schema';
import { ItemRewardModule } from '../item-reward.module';
import { ItemRewardService } from './item-reward.service';
import { RngService } from './rng.service';

describe('Weight y rarity de equipos obtenidos como recompensa', () => {
    let module: TestingModule;
    let items: ItemService;
    let bonuses: BonusService;
    let rng: RngService;
    let rewardItems: ItemRewardService;
    const mapper = new CharacterMapper();

    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemRewardModule, DropModule] }).compile();
        items = module.get(ItemService);
        bonuses = module.get(BonusService);
        rng = module.get(RngService);
        rewardItems = module.get(ItemRewardService);
    });
    afterEach(() => jest.restoreAllMocks());
    afterAll(async () => { await module.close(); });

    function explicitBonus(): BonusInItem {
        const definition = BONUS_LIST.find(entry => entry.bonus_ref_name === 'veneno' && entry.category.type === 'generic')!;
        return { bonusFullName: definition.full_name, bonusRef: definition.bonus_ref_name,
            category: definition.category, bonusValue: 15, effects: definition.effects,
            displayFormat: definition.displayFormat, origin: 'configured' };
    }

    function options(withBonus: boolean): EquipRewardOptions | undefined {
        return withBonus ? { type: 'equip', superficial: { itemLv: 110, upgradeLv: 3 },
            bonus: { explicitBonus: [explicitBonus()] } } : undefined;
    }

    function expectRating(item: unknown, withBonus: boolean): void {
        expect(item).toMatchObject(withBonus ? { weight: 3, rarity: 'Magico' } : { weight: 0, rarity: 'Comun' });
    }

    it.each([false, true])('drop de mob calcula ambos campos al generar el equipo (bonus: %s)', withBonus => {
        jest.spyOn(rng, 'pickWeightedResult')
            .mockReturnValueOnce('mob_specific').mockReturnValueOnce(String(IdItem.ESPADA))
            .mockReturnValueOnce('normal').mockReturnValueOnce(withBonus ? '1' : '0').mockReturnValueOnce('0');
        jest.spyOn(items, 'rollItemLv').mockReturnValue(110);
        jest.spyOn(items, 'generateRandomImplicitBonus').mockReturnValue([]);
        jest.spyOn(bonuses, 'generatorBonus').mockReturnValue(withBonus ? [explicitBonus()] : []);
        const mob = { enemie_type: 'mob', dificultad: 1, lv: 1, specific_drop: [IdItem.ESPADA] } as MobModel;
        const result = module.get(ItemDropService).dropItem(mob, GENERAL_CHARACTER_STATS.bonus.miscs);
        expect(result).toMatchObject({ itemLv: 110 });
        expectRating(result, withBonus);
        expect(result?.price).toBe(withBonus ? 218 : 102);
    });

    it.each([false, true])('cofre devuelve y guarda ambos campos en el inventario resultante (bonus: %s)', withBonus => {
        const chest = { ...structuredClone(CHEST_LIST[0]), rewardConfig: 'all' as const,
            rewards: [{ type_reward: 'item' as const, idItem: IdItem.ESPADA, weight: 1, rewardOptions: options(withBonus) }],
            id: 'chest', cantidad: 1, position: { row: 0, col: 0 } };
        const source = structuredClone(GENERAL_CHARACTER);
        source.inventario = [chest];
        jest.spyOn(items, 'getUpdatedInventoryItem').mockReturnValue(chest);
        // Estas recompensas no otorgan EXP ni requieren recalcular buffs.
        const service = new CharacterChestService(mapper, items, rng, {} as CharacterBuffService, rewardItems);
        const result = service.openChest(source, { itemId: 'chest' });
        expectRating(result.response.newItems[0], withBonus);
        expectRating(result.character.inventario[0], withBonus);
        expect(result.response.newItems[0].price).toBe(withBonus ? 349 : 102);
        expect(result.character.inventario[0].price).toBe(withBonus ? 349 : 102);
        expect(source.inventario).toEqual([chest]);
    });

    it.each([false, true])('misión conserva ambos campos desde la descripción hasta el inventario (bonus: %s)', withBonus => {
        const service = new MissionRewardService(items, rewardItems);
        const rewards = [{ type: 'item' as const, itemId: IdItem.ESPADA, rewardOptions: options(withBonus) }];
        const [detail] = service.describe(rewards);
        if (detail.type !== 'item') throw new Error('Recompensa inválida');
        expectRating(detail.item, withBonus);
        expect(detail.item.price).toBe(withBonus ? 349 : 102);
        const entity = mapper.toDomain(structuredClone(GENERAL_CHARACTER));
        service.grant(entity, rewards, 0);
        const item = mapper.toPersistence(entity).inventario[0] as EquipType;
        expectRating(item, withBonus);
        expect(item.price).toBe(withBonus ? 349 : 102);
        if (withBonus) expect(item).toMatchObject({ itemLv: 110, upgradeLv: 3 });
    });
});
