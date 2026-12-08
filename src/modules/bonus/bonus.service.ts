import { Injectable } from "@nestjs/common";
import { BonusWeightService } from "./services/bonus-weight.service";
import { LimitBonusService } from "./services/limit-bonus.service";
import { GenerateItemBonusService } from "./services/generate-item-bonus.service";
import { BonusCategory, BonusInItem, EquipType, Stats, subTypeEquip } from "netim2-shared";
import type { ItemBonusQuality } from 'netim2-shared/dist/bonus/item-bonus-quaility.type';
import { ItemWeightRarityService } from './services/item-weight-rarity.service';
import type { ItemWeightRating, ItemWeightRarity } from 'netim2-shared';

@Injectable()
export class BonusService {
    constructor(
        private bonusWeightService: BonusWeightService,
        private generateItemBonusService: GenerateItemBonusService,
        private limitBonusService: LimitBonusService,
        private itemWeightRarityService: ItemWeightRarityService,
    ) { }

    generatorBonus(
        category: BonusCategory, 
        bonusUsed: BonusInItem[], 
        itemLv: number,
        quality: ItemBonusQuality =  'normal',
        maxQuantity: number,
        action: 'add' | 'change' | 'random',
        sub_type_equip: subTypeEquip,
        quantity?:number,
        especial: boolean = false,
    ): BonusInItem[] {
        return this.generateItemBonusService.buildItemBonus(
            bonusUsed,
            category,
            action,
            itemLv,
            quality,
            maxQuantity,
            sub_type_equip,
            quantity,
            especial
        )
    }

    limitStatsBonus (stats:Stats): Stats {
        return this.limitBonusService.applyBonusLimitsToStats(stats)
    }

    getTotalBonusWeight (bonus: BonusInItem[]): number {
        return this.bonusWeightService.getBonusWeight(bonus)
    }

    getItemWeightRating(item: EquipType): ItemWeightRating {
        return this.itemWeightRarityService.evaluate(item);
    }

    /**
     * Obtiene la rareza según item.weight y el máximo de cinco bonus disponibles.
     * Considera tipo de equipo, itemLv y exclusiones por implícitos. El llamador
     * debe proporcionar un peso actualizado; no modifica item.rarity ni persiste.
     */
    getItemRarity(item: EquipType): ItemWeightRarity {
        return this.itemWeightRarityService.evaluate(item, item.weight).rarity;
    }

    /**
     * Recalcula weight desde los bonus explícitos y actualiza también rarity.
     * Calcula ambos valores antes de mutar el equipo; si falla, no cambia ninguno.
     * Devuelve la misma instancia y conserva sus propiedades adicionales. No persiste.
     */
    updateItemWeightAndRarity<T extends EquipType>(item: T): T {
        const { weight, rarity } = this.getItemWeightRating(item);
        item.weight = weight;
        item.rarity = rarity;
        return item;
    }

}
