import { EquipType, IdItem } from "netim2-shared";
import { createEquipItem } from "../../factories/item-builder";


export const CHAMAN_HELMET: EquipType[] = [
    createEquipItem({
        idItem: IdItem.SOMBRERO_DE_MONJE,
        restricted: ["chaman"],
        name: 'Sombrero de Monje',
        lvReq: 1,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 300,
        slot: 0,
        itemDropConfig: {
            drop_tag: ['equipment'],
            source: ['mob_drop', 'shop'],
            mobLv: { min: 1, max: 14 },
            weight: 'VERY_RARE',
        }


    }),

    createEquipItem({
        idItem: IdItem.SOMBRERO_FENIX,
        restricted: ["chaman"],
        name: 'Sombrero Fénix',
        lvReq: 21,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 2500,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.SOMBRERO_LUZ_DEL_SOL,
        restricted: ["chaman"],
        name: 'Sombrero Luz del Sol',
        lvReq: 41,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 5000,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.SOMBRERO_DE_CARDENAL,
        restricted: ["chaman"],
        name: 'Sombrero de Cardenal',
        lvReq: 60,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 7000,
        slot: 0
    }),
    createEquipItem({
        idItem: IdItem.CASCO_TRADICIONAL,
        restricted: ["guerrero"],
        name: 'Casco Tradicional',
        lvReq: 1,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.CASCO_DE_HIERRO,
        restricted: ["guerrero"],
        name: 'Casco de Hierro',
        lvReq: 21,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 2500,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.SALLET_MASCARA_FANT,
        restricted: ["guerrero"],
        name: 'Sallet Máscara Fant.',
        lvReq: 41,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 5000,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.MASCARA_TERRORIFICA,
        restricted: ["guerrero"],
        name: 'Máscara Terrorífica',
        lvReq: 60,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 7000,
        slot: 0
    }),
    createEquipItem({
        idItem: IdItem.CAPUCHA_DE_CUERO,
        restricted: ["ninja"],
        name: 'Capucha de Cuero',
        lvReq: 1,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.CAPUCHA_DE_CADENA,
        restricted: ["ninja"],
        name: 'Capucha de Cadena',
        lvReq: 21,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 2500,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.CAPUCHA_DE_ACERO,
        restricted: ["ninja"],
        name: 'Capucha de Acero',
        lvReq: 41,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 5000,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.CAPUCHA_DE_ORCO,
        restricted: ["ninja"],
        name: 'Capucha de Orco',
        lvReq: 60,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 7000,
        slot: 0
    }),
    createEquipItem({
        idItem: IdItem.YELMO_SANGRIENTO,
        restricted: ["sura"],
        name: 'Yelmo Sangriento',
        lvReq: 1,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.YELMO_BURLON,
        restricted: ["sura"],
        name: 'Yelmo Burlón',
        lvReq: 21,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 2500,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.YELMO_CASTILLO,
        restricted: ["sura"],
        name: 'Yelmo Castillo',
        lvReq: 41,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 5000,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.CASCO_CON_CUERNOS,
        restricted: ["sura"],
        name: 'Casco con Cuernos',
        lvReq: 60,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'casco',
        maxSlots: 0,
        especial: false,
        price: 7500,
        slot: 0
    }),
]