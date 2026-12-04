import type { PiedraType } from "netim2-shared";
import { MAX_EQUIPMENT_FORGE_DURABILITY } from '../../../config/equipment-forge.config';

export const BASE_PIEDRA_ITEM = {
    forge: { durability: MAX_EQUIPMENT_FORGE_DURABILITY },
    type_utility: 'piedra',
    type: 'utility',
    size: {cols:1,rows:1},
    upgradeLv: 0,
    implicitBonus: [],
    corruptExplicitBonus: [],
    acc: false,
    lvUtility: 0,
    maxCantidad: 1,
    cantidad:1
} satisfies Partial<PiedraType>;
