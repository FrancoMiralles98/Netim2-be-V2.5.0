import type { ForgeTargetUpgradeLv } from 'netim2-shared';

/**
 * Precios por intento exclusivos de piedras, según el upgrade de destino.
 * Fórmula: fixedCost + lvUtility × perRequiredLevel. Con lvUtility 0 se cobra
 * solo el fijo. Los valores iniciales mantienen los precios actuales y permiten
 * balancear piedras sin modificar los costes del equipo.
 */
export const FORGE_PIEDRA_YANG_COST_CONFIG = {
    1: { fixedCost: 5000, perRequiredLevel: 0 },
    2: { fixedCost: 11000, perRequiredLevel: 0 },
    3: { fixedCost: 24000, perRequiredLevel: 0 },
    4: { fixedCost: 45000, perRequiredLevel: 0 },
    5: { fixedCost: 75000, perRequiredLevel: 0 },
    6: { fixedCost: 7000, perRequiredLevel: 0 },
    7: { fixedCost: 12000, perRequiredLevel: 0 },
    8: { fixedCost: 21000, perRequiredLevel: 0 },
    9: { fixedCost: 35000, perRequiredLevel: 0 },
} as const satisfies Record<ForgeTargetUpgradeLv, {
    /** Yang mínimos del intento, independientes del nivel de la piedra. */
    fixedCost: number;
    /** Yang adicionales por cada nivel de lvUtility de la piedra. */
    perRequiredLevel: number;
}>;
