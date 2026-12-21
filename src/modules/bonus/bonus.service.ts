import { Injectable } from "@nestjs/common";
import { BonusWeightService } from "./services/bonus-weight.service";
import { LimitBonusService } from "./services/limit-bonus.service";
import { GenerateItemBonusService } from "./services/generate-item-bonus.service";
import { BonusCategory, BonusInItem, EquipType, Stats, subTypeEquip } from "netim2-shared";
import type { ItemBonusQuality } from 'netim2-shared/dist/bonus/item-bonus-quaility.type';
import { ItemWeightRarityService } from './services/item-weight-rarity.service';
import type { ItemWeightRating, ItemWeightRarity } from 'netim2-shared';
import { EquipmentSellPriceService } from '../shared/services/equipment-sell-price.service';

@Injectable()
export class BonusService {
    constructor(
        private bonusWeightService: BonusWeightService,
        private generateItemBonusService: GenerateItemBonusService,
        private limitBonusService: LimitBonusService,
        private itemWeightRarityService: ItemWeightRarityService,
        private readonly sellPrices: EquipmentSellPriceService,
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

    /** Expone los pesos mínimos por rareza para un tipo de equipo de referencia a itemLv 100. */
    getMinimumRarityWeights(subTypeEquip: subTypeEquip): Record<ItemWeightRarity, number> {
        return this.itemWeightRarityService.getMinimumRarityWeights(subTypeEquip);
    }

    /**
     * Obtiene la rareza según item.weight y el máximo de cinco bonus disponibles.
     * Usa la referencia del tipo de equipo a ItemLv 100, sin exclusiones por implícitos. El llamador
     * debe proporcionar un peso actualizado; no modifica item.rarity ni persiste.
     */
    getItemRarity(item: EquipType): ItemWeightRarity {
        return this.itemWeightRarityService.evaluate(item, item.weight).rarity;
    }

    /**
     * Recalcula weight desde los explícitos y actualiza rarity y el precio de venta.
     * Calcula los valores antes de mutar el equipo; si falla, no cambia ninguno.
     * Devuelve la misma instancia y conserva sus propiedades adicionales. No persiste.
     */
    updateItemWeightAndRarity<T extends EquipType>(item: T): T & { maxWeight: number } {
        const { weight, rarity, maxWeight, percentage } = this.getItemWeightRating(item);
        const price = this.sellPrices.calculate(item.lvReq, item.upgradeLv, percentage);
        return Object.assign(item, { weight, rarity, maxWeight, price });
    }

}
