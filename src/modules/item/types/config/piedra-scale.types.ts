import type { BonusOrigin, BonusRefKeys } from 'netim2-shared';

/** Base común de las configuraciones de implícitos; pendiente de mover a netim2-shared. */
export interface BaseImplicitConfig {
    sign?: 'positive' | 'negative';
    bonusRefKey: BonusRefKeys;
    origin: Extract<BonusOrigin, 'configured'>;
}

/** +0 a +5 normales; +6 y +7 reservados a mejoras especiales de piedras. */
export type PiedraUpgradeLv = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Patrones de piedras: el número indica el valor en +5; +6 y +7 pueden superarlo. */
export type PiedraPatternScaleType = 
| 'piedra_scale_to_10'
| 'piedra_scale_to_12'
| 'piedra_scale_to_13'
| 'piedra_scale_to_15'
| 'piedra_scale_to_20'
| 'piedra_scale_to_25'
| 'piedra_scale_to_30'
| 'piedra_scale_to_35'
| 'piedra_scale_to_40'
| 'piedra_scale_to_45'
| 'piedra_scale_to_50'
| 'piedra_scale_to_55'
| 'piedra_scale_to_60'
| 'piedra_scale_to_65'
| 'piedra_scale_to_70'
| 'piedra_scale_to_75'
| 'piedra_scale_to_80'
| 'piedra_scale_to_85'
| 'piedra_scale_to_100'


/** Cada patrón debe declarar sus ocho valores, desde +0 hasta +7 inclusive. */
export type PiedraPatternScale = Record<PiedraPatternScaleType, Record<PiedraUpgradeLv, number>>;

/** Implícito por patrón exclusivo de piedras; añadirlo a la unión ImplicitBonusConfig. */
export interface PiedraImplicitConfig extends BaseImplicitConfig {
    type: 'piedra';
    patternScale: PiedraPatternScaleType;
    multiplicateValue?: number;
}
