import { EquipType, IdItem } from "netim2-shared";
import { createEquipItem } from "src/modules/item/factories/item-builder";


export const ARMADURA_LIST: EquipType[] = [
    createEquipItem({
        idItem: IdItem.ARMADURA_PLACAS_REQUIEM,
        restricted: ["sura"],
        name: 'Armadura Placas Réquiem',
        lvReq: 1,
        size: { rows: 2, cols: 1 },
        sub_type_equip: 'armadura',
        maxSlots: 3,
        especial: false,
        price: 1000,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ARMADURA_PLACAS_DE_BRUJO,
        restricted: ["sura"],
        name: 'Armadura Placas de Brujo',
        lvReq: 9,
        size: { rows: 2, cols: 1 },
        sub_type_equip: 'armadura',
        maxSlots: 3,
        especial: false,
        price: 1500,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ARMADURA_DE_DESGRACIA,
        restricted: ["sura"],
        name: 'Armadura de Desgracia',
        lvReq: 18,
        size: { rows: 2, cols: 1 },
        sub_type_equip: 'armadura',
        maxSlots: 3,
        especial: false,
        price: 2000,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ARMADURA_PLACAS_FANTASMA,
        restricted: ["sura"],
        name: 'Armadura Placas Fantasma',
        lvReq: 26,
        size: { rows: 2, cols: 1 },
        sub_type_equip: 'armadura',
        maxSlots: 3,
        especial: false,
        price: 3000,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ARMADURA_YIN_YANG,
        restricted: ["sura"],
        name: 'Armadura Yin-Yang',
        lvReq: 34,
        size: { rows: 2, cols: 1 },
        sub_type_equip: 'armadura',
        maxSlots: 3,
        especial: false,
        price: 4500,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ARMADURA_PLACAS_MISTICA,
        restricted: ["sura"],
        name: 'Armadura Placas Mística',
        lvReq: 42,
        size: { rows: 2, cols: 1 },
        sub_type_equip: 'armadura',
        maxSlots: 3,
        especial: false,
        price: 5500,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ARMADURA_PLACAS_DE_NIEBLA,
        restricted: ["sura"],
        name: 'Armadura Placas de Niebla',
        lvReq: 48,
        size: { rows: 2, cols: 1 },
        sub_type_equip: 'armadura',
        maxSlots: 3,
        especial: false,
        price: 6500,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ARMADURA_MASCARA_FANTASMA,
        restricted: ["sura"],
        name: 'Armadura Máscara Fantasma',
        lvReq: 54,
        size: { rows: 2, cols: 1 },
        sub_type_equip: 'armadura',
        maxSlots: 3,
        especial: false,
        price: 7500,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ARMADURA_PLACAS_ESPIRITU,
        restricted: ["sura"],
        name: 'Armadura Placas Espiritu',
        lvReq: 61,
        size: { rows: 2, cols: 1 },
        sub_type_equip: 'armadura',
        maxSlots: 3,
        especial: false,
        price: 8000,
        slot: 0
    }),
    createEquipItem({
        idItem: IdItem.ARMADURA_PLACAS_MAGICA,
        restricted: ["sura"],
        name: 'Armadura Placas Mágica',
        lvReq: 68,
        size: { rows: 2, cols: 1 },
        sub_type_equip: 'armadura',
        maxSlots: 3,
        especial: false,
        price: 8500,
        slot: 0
    }),
]