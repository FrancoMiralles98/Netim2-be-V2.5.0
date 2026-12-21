import type { ItemWeightRarity, UpgradeLv } from 'netim2-shared';

/** Multiplicador por nivel requerido: baseMultiplier + lvReq / requiredLevelDivisor. */
export const EQUIPMENT_SELL_LEVEL_PRICE_CONFIG = {
    baseMultiplier: 1,
    requiredLevelDivisor: 50,
} as const;

/** Multiplicadores directos sobre el precio base; no se acumulan entre mejoras. */
export const EQUIPMENT_SELL_UPGRADE_MULTIPLIERS: Record<UpgradeLv, number> = {
    0: 1, 1: 1.15, 2: 1.35, 3: 1.6, 4: 2, 5: 2.5,
    6: 3.2, 7: 4.2, 8: 5.6, 9: 7.5,
    // Se conserva el soporte de las mejoras especiales existentes.
    10: 10, 11: 13,
};

/**
 * Valor máximo de cada rareza antes de multiplicadores de nivel y mejora.
 * Cada tramo parte del máximo anterior: Magico 100→300, Raro 300→900, etc.
 * Los límites porcentuales proceden de ITEM_WEIGHT_RARITY_CONFIG; Ancestral termina al 100%.
 */
export const EQUIPMENT_SELL_RARITY_MAX_PRICES: Record<ItemWeightRarity, number> = {
    Comun: 100, Magico: 500, Raro: 6_000, Epico: 60_000, Unico: 125_000, Ancestral: 250_000,
};
