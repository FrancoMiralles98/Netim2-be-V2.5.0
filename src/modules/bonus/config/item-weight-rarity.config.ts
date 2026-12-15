import type { ItemWeightRarityConfig } from 'netim2-shared';

/**
 * Umbrales iniciales sobre el porcentaje del peso máximo posible del equipo.
 * Recorrer en el orden declarado y conservar la última rareza cuyo umbral se cumpla.
 * minPercentageExclusive exige superar el mínimo; en los demás casos basta igualarlo.
 * Peso no positivo es Comun; cualquier porcentaje positivo menor que 25 es Magico.
 * Cada tramo termina donde empieza el siguiente; Ancestral no tiene techo.
 *
 * El máximo de rareza es la referencia del tipo de equipo a ItemLv 100, sin
 * exclusiones por implícitos y con cinco bonus explícitos. El ItemLv real sigue
 * afectando los valores y el peso obtenido, pero no mueve los umbrales de rareza.
 * El porcentaje no representa una probabilidad de obtención.
 */
export const ITEM_WEIGHT_RARITY_CONFIG = {
    Comun: { minPercentage: 0 },
    Magico: { minPercentage: 0, minPercentageExclusive: true },
    Raro: { minPercentage: 25 },
    Epico: { minPercentage: 50 },
    Unico: { minPercentage: 75 },
    Ancestral: { minPercentage: 90 },
} as const satisfies ItemWeightRarityConfig;
