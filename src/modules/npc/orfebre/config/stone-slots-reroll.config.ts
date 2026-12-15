import { IdItem } from 'netim2-shared';

/** Consumible para volver a sortear la cantidad de slots de piedras del equipo. */
export const STONE_SLOTS_REROLL_REQUIRED_ITEM_ID = IdItem.PRISMA_DE_TRANSFIGURACION;

/** Pesos enteros del reroll; solo participan cantidades que no superen maxSlots del equipo. */
export const STONE_SLOTS_REROLL_WEIGHTS: Record<0 | 1 | 2 | 3, number> = {
    0: 10,
    1: 45,
    2: 30,
    3: 15,
};
