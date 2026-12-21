import { IdItem, type AttributesRefKeys } from 'netim2-shared';
import type { CharacterResetMaterial } from 'netim2-shared';

export const CHARACTER_ATTRIBUTE_RESET_CONFIG = {
    STR: { idItem: IdItem.PERGAMINO_DE_REDISTRIBUCION_STR, quantity: 1 },
    DEX: { idItem: IdItem.PERGAMINO_DE_REDISTRIBUCION_DEX, quantity: 1 },
    INT: { idItem: IdItem.PERGAMINO_DE_REDISTRIBUCION_INT, quantity: 1 },
    VIT: { idItem: IdItem.PERGAMINO_DE_REDISTRIBUCION_VIT, quantity: 1 },
} as const satisfies Record<AttributesRefKeys, CharacterResetMaterial>;

export const CHARACTER_SPECIALITY_RESET_CONFIG = {
    idItem: IdItem.PERGAMINO_DE_REENCARNACION, quantity: 1,
} as const satisfies CharacterResetMaterial;
