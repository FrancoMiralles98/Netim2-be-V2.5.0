import type { ItemBonusQuality } from 'netim2-shared/dist/bonus/item-bonus-quaility.type';

/**
 * Pesos para sortear la cantidad de slots de piedras según la calidad del drop.
 * Las claves son cantidades de slots. Cada fila suma 100 para maxSlots = 3.
 * Si el equipo admite menos slots, solo participan las cantidades de 0 a maxSlots
 * y sus pesos se normalizan al sortear. maxSlots = 0 devuelve 0 sin tirada.
 *
 * Se usa la calidad sorteada del drop, independiente de la rareza por weight.
 * Si se agregan equipos con maxSlots > 3, deben configurarse sus nuevos resultados.
 */
export const EQUIP_STONE_SLOTS_CHANCE_CONFIG = {
    normal: { 0: 65, 1: 25, 2: 8, 3: 2 },
    magic: { 0: 45, 1: 35, 2: 15, 3: 5 },
    rare: { 0: 25, 1: 35, 2: 30, 3: 10 },
    epic: { 0: 10, 1: 25, 2: 40, 3: 25 },
    unique: { 0: 5, 1: 15, 2: 35, 3: 45 },
} as const satisfies Record<ItemBonusQuality, Readonly<Record<number, number>>>;
