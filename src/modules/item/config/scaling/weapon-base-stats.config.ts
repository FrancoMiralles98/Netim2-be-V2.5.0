import { TypeWeapon } from "netim2-shared";
import { WeaponDamageScalingConfig } from "../../types/config/equip-base-stats.type";

export const WEAPON_BASE_STAT_CONFIG: Record<TypeWeapon, WeaponDamageScalingConfig> = {
    flecha: {
        ad: {
            min: { base: 12, perLv: 1.8, power: 1 },
            max: { base: 29, perLv: 1.9, power: 1.02 },
        },
    },

    campana: {
        ad: {
            min: { base: 11, perLv: 1.4, power: 1 },
            max: { base: 15, perLv: 1.4, power: 1 },
        },
        ap: {
            min: { base: 10, perLv: 1.3, power: 1 },
            max: { base: 16, perLv: 1.3, power: 1 },
        },
    },

    daga: {
        ad: {
            min: { base: 8, perLv: 1.25, power: 1 },
            max: { base: 11, perLv: 1.25, power: 1.01 },
        },
    },

    dos_manos: {
        ad: {
            min: { base: 14, perLv: 1.65, power: 1 },
            max: { base: 22, perLv: 1.65, power: 1.015 },
        },
    },

    espada: {
        ad: {
            min: { base: 13, perLv: 1.5, power: 1 },
            max: { base: 15, perLv: 1.5, power: 1 },
        },
        ap: {
            min: { base: 15, perLv: 1.2, power: 1 },
            max: { base: 19, perLv: 1.4, power: 1 },
        },
    },

    fan: {
        ad: {
            min: { base: 7, perLv: 1.25, power: 1 },
            max: { base: 13, perLv: 1.25, power: 1 },
        },
        ap: {
            min: { base: 15, perLv: 1.6, power: 1 },
            max: { base: 19, perLv: 1.75, power: 1.01 },
        },
    },


}
