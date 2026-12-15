import type { ItemWeightRarity, UpgradeLv } from 'netim2-shared';

/** Precio base por nivel: base + perRequiredLevel × lvReq ^ power. */
export const EQUIPMENT_SELL_LEVEL_PRICE_CONFIG = {
    base: 100,
    perRequiredLevel: 20,
    power: 1.3,
} as const;

/** Multiplicadores directos sobre el precio base; no se acumulan entre mejoras. */
export const EQUIPMENT_SELL_UPGRADE_MULTIPLIERS: Record<UpgradeLv, number> = {
    0: 1, 1: 1.1, 2: 1.25, 3: 1.45, 4: 1.7, 5: 2,
    6: 3, 7: 5, 8: 8, 9: 10,
    10: 13, 11: 17,
};

/** Multiplicadores de venta al NPC según la rareza calculada del equipo. */
export const EQUIPMENT_SELL_RARITY_MULTIPLIERS: Record<ItemWeightRarity, number> = {
    Comun: 1, Magico: 1.15, Raro: 4, Epico: 9, Unico: 18, Ancestral: 36,
};
