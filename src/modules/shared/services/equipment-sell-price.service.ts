import { Injectable } from '@nestjs/common';
import type { ItemWeightRarity, UpgradeLv } from 'netim2-shared';
import { EQUIPMENT_SELL_LEVEL_PRICE_CONFIG, EQUIPMENT_SELL_RARITY_MAX_PRICES,
    EQUIPMENT_SELL_UPGRADE_MULTIPLIERS } from '../config/equipment-sell-price.config';
import { ITEM_WEIGHT_RARITY_CONFIG } from '../../bonus/config/item-weight-rarity.config';

/** Calcula el precio de venta del equipo al NPC, independiente de las ofertas de compra. */
@Injectable()
export class EquipmentSellPriceService {
    /**
     * Interpola el valor dentro de la rareza usando el porcentaje de weight ya evaluado.
     * Limita ese porcentaje a 0–100; itemLv no añade otro multiplicador de precio.
     * Descarta decimales una sola vez, después de aplicar lvReq y upgradeLv.
     */
    calculate(lvReq: number, upgradeLv: UpgradeLv, percentage: number): number {
        if (!Number.isSafeInteger(lvReq) || lvReq < 0 || !Number.isSafeInteger(upgradeLv)
            || !Object.hasOwn(EQUIPMENT_SELL_UPGRADE_MULTIPLIERS, upgradeLv)
            || !Number.isFinite(percentage)) {
            throw new Error('Nivel requerido, mejora o porcentaje inválidos para calcular el precio de venta');
        }
        const { baseMultiplier, requiredLevelDivisor } = EQUIPMENT_SELL_LEVEL_PRICE_CONFIG;
        const upgrade = EQUIPMENT_SELL_UPGRADE_MULTIPLIERS[upgradeLv];
        if (![baseMultiplier, upgrade].every(value => Number.isFinite(value) && value >= 0)
            || !Number.isFinite(requiredLevelDivisor) || requiredLevelDivisor <= 0) {
            throw new Error('Configuración del precio de venta inválida');
        }
        const basePrice = this.interpolateBasePrice(Math.max(0, Math.min(100, percentage)));
        const price = Math.floor(basePrice * (baseMultiplier + lvReq / requiredLevelDivisor) * upgrade);
        if (!Number.isSafeInteger(price) || price < 0) throw new Error('El precio de venta excede el rango permitido');
        return price;
    }

    /** Une los máximos de rareza sin saltos de precio en sus fronteras. */
    private interpolateBasePrice(percentage: number): number {
        const rarities = Object.keys(ITEM_WEIGHT_RARITY_CONFIG) as ItemWeightRarity[];
        let startPrice = EQUIPMENT_SELL_RARITY_MAX_PRICES.Comun;
        if (!Number.isFinite(startPrice) || startPrice < 0) throw new Error('Configuración del precio de venta inválida');
        for (let index = 1; index < rarities.length; index++) {
            const rarity = rarities[index];
            const nextRarity = rarities[index + 1];
            const start = ITEM_WEIGHT_RARITY_CONFIG[rarity].minPercentage;
            const end = nextRarity ? ITEM_WEIGHT_RARITY_CONFIG[nextRarity].minPercentage : 100;
            const endPrice = EQUIPMENT_SELL_RARITY_MAX_PRICES[rarity];
            if (!Number.isFinite(endPrice) || endPrice < startPrice || end <= start) {
                throw new Error('Configuración del precio de venta inválida');
            }
            if (percentage <= end) {
                const progress = (percentage - start) / (end - start);
                return startPrice + progress * (endPrice - startPrice);
            }
            startPrice = endPrice;
        }
        throw new Error('No existe un tramo de precio para el porcentaje indicado');
    }
}
