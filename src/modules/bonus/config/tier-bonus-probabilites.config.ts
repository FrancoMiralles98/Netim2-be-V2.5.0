import { BonusTierLv } from "netim2-shared";
import type { ItemBonusQuality } from 'netim2-shared/dist/bonus/item-bonus-quaility.type';

/**
 * Probabilidades de aparición de cada tier de bonus genérico segun la calidad.
 * 
 * @note esta calidad puede variar segun el conexto en que se este usando, si se en el drop
 * de un item de un mob hay chances de que pueda tener una calidad alta de bonus, si viene del
 * cambio con el Encantador siempre se tomara el valor 'normal'
 *
 * Define la distribución de rareza para los tiers de bonus al momento de generarlos
 * Cada clave representa un nivel de tier, y su valor indica la probabilidad de ser seleccionado
 *
 * @note :
 * - Se utilizan en sistemas de roll acumulativo asi que las probabilidades deben sumar 100.
 *
 */
export const TIER_BONUS_PROBABILITIES_X_QUALITY: Record<ItemBonusQuality, Record<BonusTierLv, number>> = {
    normal: {
        1: 55,
        2: 37,
        3: 7,
        4: 1
    },
    magic: {
        1: 45,
        2: 34,
        3: 20,
        4: 1
    },
    rare: {
        1: 35,
        2: 35,
        3: 25,
        4: 5
    },
    epic: {
        1: 20,
        2: 40,
        3: 30,
        4: 10
    },
    unique: {
        1: 5,
        2: 30,
        3: 45,
        4: 20
    }
}

/**
 * Probabilidades de equipos con especial=true, independientes de la tabla normal.
 * La calidad normal tiene 30 % de tier 4; las calidades superiores conservan
 * una ventaja adicional. Cada fila suma 100; las restricciones de candidatos
 * y el fallback de tiers vacíos siguen aplicándose durante la generación.
 */
export const SPECIAL_TIER_BONUS_PROBABILITIES_X_QUALITY: Record<ItemBonusQuality, Record<BonusTierLv, number>> = {
    normal: { 1: 35, 2: 25, 3: 10, 4: 30 },
    magic: { 1: 25, 2: 25, 3: 15, 4: 35 },
    rare: { 1: 20, 2: 20, 3: 20, 4: 40 },
    epic: { 1: 10, 2: 20, 3: 25, 4: 45 },
    unique: { 1: 5, 2: 15, 3: 30, 4: 50 },
};

/** Tablas base para generación y futura exposición al frontend; no son chances efectivas tras exclusiones. */
export const EQUIPMENT_TIER_BONUS_PROBABILITIES = {
    normal: TIER_BONUS_PROBABILITIES_X_QUALITY,
    special: SPECIAL_TIER_BONUS_PROBABILITIES_X_QUALITY,
};
