import { Injectable } from '@nestjs/common';
import type { ItemWeightRarity, UpgradeLv } from 'netim2-shared';
import { EQUIPMENT_SELL_LEVEL_PRICE_CONFIG, EQUIPMENT_SELL_RARITY_MULTIPLIERS,
    EQUIPMENT_SELL_UPGRADE_MULTIPLIERS } from '../config/equipment-sell-price.config';

/** Calcula el precio de venta del equipo al NPC, independiente de las ofertas de compra. */
@Injectable()
export class EquipmentSellPriceService {
    /** Aplica nivel, mejora y rareza; descarta los decimales una sola vez al finalizar. */
    calculate(lvReq: number, upgradeLv: UpgradeLv, rarity: ItemWeightRarity): number {
        if (!Number.isSafeInteger(lvReq) || lvReq < 0 || !Number.isSafeInteger(upgradeLv)
            || !Object.hasOwn(EQUIPMENT_SELL_UPGRADE_MULTIPLIERS, upgradeLv)
            || !Object.hasOwn(EQUIPMENT_SELL_RARITY_MULTIPLIERS, rarity)) {
            throw new Error('Nivel requerido, mejora o rareza inválidos para calcular el precio de venta');
        }
        const { base, perRequiredLevel, power } = EQUIPMENT_SELL_LEVEL_PRICE_CONFIG;
        const upgrade = EQUIPMENT_SELL_UPGRADE_MULTIPLIERS[upgradeLv];
        const rarityMultiplier = EQUIPMENT_SELL_RARITY_MULTIPLIERS[rarity];
        if (![base, perRequiredLevel, power, upgrade, rarityMultiplier].every(value => Number.isFinite(value) && value >= 0)) {
            throw new Error('Configuración del precio de venta inválida');
        }
        const price = Math.floor((base + perRequiredLevel * Math.pow(lvReq, power)) * upgrade * rarityMultiplier);
        if (!Number.isSafeInteger(price) || price < 0) throw new Error('El precio de venta excede el rango permitido');
        return price;
    }
}
