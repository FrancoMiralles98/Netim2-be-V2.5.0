import type { ForgeTargetUpgradeLv } from 'netim2-shared';

/** Costes en yang exclusivos del equipo por intento, según el upgrade de destino (+1 a +9). */
export const FORGE_YANG_COST_CONFIG = {
    1: { fixedCost: 100, perRequiredLevel: 20 },
    2: { fixedCost: 250, perRequiredLevel: 40 },
    3: { fixedCost: 600, perRequiredLevel: 60 },
    4: { fixedCost: 1500, perRequiredLevel: 120 },
    5: { fixedCost: 3500, perRequiredLevel: 240 },
    6: { fixedCost: 7000, perRequiredLevel: 360 },
    7: { fixedCost: 12000, perRequiredLevel: 720 },
    8: { fixedCost: 21000, perRequiredLevel: 1400 },
    9: { fixedCost: 35000, perRequiredLevel: 2800 },
} as const satisfies Record<ForgeTargetUpgradeLv, {
    /** Coste mínimo del intento, independiente del nivel requerido del ítem. */
    fixedCost: number;
    /** Yang adicionales por cada nivel requerido; regula el coste de equipos de mayor nivel. */
    perRequiredLevel: number;
}>;
