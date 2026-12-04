import { UpgradeLv } from "netim2-shared";

/**
 * Multiplicadores por paso: cada mejora multiplica el valor entero de la anterior.
 * Se comienza con Math.round(valorBase) en +0 y se redondea tras cada paso.
 * Ejemplo: máximo 18 en +0 → 64 en +8 → Math.round(64 × 1.30) = 83 en +9.
 * /// Balanceado 0.5
 */
export const UPGRADE_MULTIPLIER: Record<UpgradeLv, number> = {
    0: 1,
    1: 1.1,
    2: 1.11,
    3: 1.12,
    4: 1.13,
    5: 1.14,
    6: 1.15,
    7: 1.16,
    8: 1.17,
    9: 1.18,
    10: 1.15,
    11: 1.12,
}
