import { IdItem } from 'netim2-shared';
import type { subTypeEquip } from 'netim2-shared';
import { EQUIP_RULES } from '../../../item/config/items-rule.const';

/** Máximo de explícitos bloqueados por equipo; media/habilidad cuentan juntos como uno. */
export const MAX_LOCKED_EXPLICIT_BONUSES = 1;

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
    /** El cambio de implícitos aleatorios utiliza Esencia Arcana en ambos rangos de nivel. */
    changeRandomImplicit: { low: IdItem.ESENCIA_ARCANA, high: IdItem.ESENCIA_ARCANA },
    /** Material para volver a sortear el nivel interno del equipo. */
    rerollItemLv: IdItem.PINZAS_DEL_TIEMPO,
    lockBonus: IdItem.PERGAMINO_DE_UNION_V1,
    unlockBonus: IdItem.PERGAMINO_DE_SEPARACION_V1,
} as const;
