import { subTypeEquip } from "netim2-shared";
import { ArmorDamageScalingConfig } from "../../types/config/equip-base-stats.type";

/**
 * //Balanceado 0.5
 */
export const ARMOR_BASE_STAT_CONFIG: Record<
    Extract<subTypeEquip, 'armadura' | 'casco' | 'escudo' | 'botas'>, ArmorDamageScalingConfig>
    = {
    armadura: {
        def: { base: 16, perLv: 0.95, power: 1.03 },
    },

    botas: {
        def: { base: 1, perLv: 0.2, power: 1 },
    },

    casco: {
        def: { base: 7, perLv: 0.5, power: 1 },
    },

    escudo: {
        def: { base: 10, perLv: 0.8, power: 1 },
    },
}