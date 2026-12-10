import type { PiedraPatternScale } from '../../types/config/piedra-scale.types';

/**
 * Patrones exclusivos de piedras: ocho valores por patrón, de +0 a +7.
 * El número del nombre indica el valor en +5, la mejora máxima normal.
 * Los incrementos son pequeños al principio y crecen en las mejoras altas.
 * +6 y +7 son especiales: alcanzan aproximadamente el 120 % y el 140 %
 * del valor normal, respectivamente, con valores enteros configurados por patrón.
 */
export const PIEDRA_PATTERN_SCALE_CONFIG: PiedraPatternScale = {
    piedra_scale_to_10: {
        0: 1,
        1: 2,
        2: 3,
        3: 5,
        4: 7,
        5: 10,
        6: 12,
        7: 14,
    },
    piedra_scale_to_12: {
        0: 1, 1: 2, 2: 3, 3: 5, 4: 8, 5: 12, 6: 14, 7: 17,
    },
    piedra_scale_to_13: {
        0: 1, 1: 2, 2: 3, 3: 5, 4: 8, 5: 13, 6: 16, 7: 18,
    },
    piedra_scale_to_15: {
        0: 1, 1: 2, 2: 4, 3: 7, 4: 10, 5: 15, 6: 18, 7: 21,
    },
    piedra_scale_to_20: {
        0: 1, 1: 2, 2: 5, 3: 9, 4: 14, 5: 20, 6: 24, 7: 28,
    },
    piedra_scale_to_25: {
        0: 1, 1: 3, 2: 6, 3: 11, 4: 17, 5: 25, 6: 30, 7: 35,
    },
    piedra_scale_to_30: {
        0: 1, 1: 3, 2: 7, 3: 13, 4: 21, 5: 30, 6: 36, 7: 42,
    },
    piedra_scale_to_35: {
        0: 1, 1: 3, 2: 8, 3: 15, 4: 24, 5: 35, 6: 42, 7: 49,
    },
    piedra_scale_to_40: {
        0: 1, 1: 4, 2: 9, 3: 17, 4: 28, 5: 40, 6: 48, 7: 56,
    },
    piedra_scale_to_45: {
        0: 1, 1: 4, 2: 10, 3: 20, 4: 32, 5: 45, 6: 54, 7: 63,
    },
    piedra_scale_to_50: {
        0: 1, 1: 5, 2: 12, 3: 22, 4: 35, 5: 50, 6: 60, 7: 70,
    },
    piedra_scale_to_55: {
        0: 1, 1: 5, 2: 13, 3: 24, 4: 38, 5: 55, 6: 66, 7: 77,
    },
    piedra_scale_to_60: {
        0: 1, 1: 5, 2: 14, 3: 26, 4: 42, 5: 60, 6: 72, 7: 84,
    },
    piedra_scale_to_65: {
        0: 1, 1: 6, 2: 15, 3: 29, 4: 45, 5: 65, 6: 78, 7: 91,
    },
    piedra_scale_to_70: {
        0: 1, 1: 6, 2: 16, 3: 31, 4: 49, 5: 70, 6: 84, 7: 98,
    },
    piedra_scale_to_75: {
        0: 1, 1: 6, 2: 17, 3: 33, 4: 52, 5: 75, 6: 90, 7: 105,
    },
    piedra_scale_to_80: {
        0: 1, 1: 7, 2: 18, 3: 35, 4: 56, 5: 80, 6: 96, 7: 112,
    },
    piedra_scale_to_85: {
        0: 1, 1: 7, 2: 19, 3: 37, 4: 59, 5: 85, 6: 102, 7: 119,
    },
    piedra_scale_to_100: {
        0: 1, 1: 8, 2: 22, 3: 43, 4: 69, 5: 100, 6: 120, 7: 140,
    },
};
