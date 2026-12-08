import { IdItem } from 'netim2-shared';
import type { subTypeEquip } from 'netim2-shared';
import { EQUIP_RULES } from '../../../item/config/items-rule.const';

/** Tipos admitidos por las consultas del catálogo del encantador. */
export const ENCHANT_EQUIPMENT_TYPES = [
    'arma', 'armadura', 'casco', 'brazalete', 'collar', 'pendiente', 'botas', 'escudo',
] as const satisfies readonly subTypeEquip[];

/** Reglas y consumibles del encantador; cada acción consume una unidad. */
export const ENCHANT_CONFIG = {
    /** Hasta nivel 15 inclusive se utilizan los materiales de nivel bajo. */
    lowLevelMax: 15,
    regularBonusLimit: EQUIP_RULES.MAX_EXPLICIT_BONUS - 1,
    /** Porcentaje de éxito al añadir explícitos o 6/7; un fallo consume el material. */
    additionSuccessChance: 80,
    add: { low: IdItem.FUERZA_VERDE, high: IdItem.OBJETO_DE_COACCION },
    change: { low: IdItem.MAGIA_VERDE, high: IdItem.OBJETO_ENCANTADO },
    fifth: IdItem.BOLA_BENDICION,
    add6_7: IdItem.OBJETO_DE_ASCENDENCIA,
    change6_7: IdItem.OBJETO_MISTICO,
} as const;
