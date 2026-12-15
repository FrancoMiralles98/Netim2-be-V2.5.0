import { EquipType, IdItem } from "netim2-shared";
import { createEquipItem } from "../../factories/item-builder";


export const BOTAS_LIST: EquipType[] = [
    createEquipItem({
        idItem: IdItem.ZAPATILLAS_DE_CUERO,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatillas de cuero',
        lvReq: 1,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ZAPATOS_CORTEZA_DE_BAMBU,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatos Corteza de Bambú',
        lvReq: 8,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ZAPATOS_DE_MADERA,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatos de Madera',
        lvReq: 15,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 1300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ZAPATOS_ADORNO_DE_ORO,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatos Adorno de Oro',
        lvReq: 22,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 1800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.BOTAS_DE_CUERO,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Botas de Cuero',
        lvReq: 28,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 2300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ZAPATOS_DORADOS,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatos Dorados',
        lvReq: 33,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 2800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.BOTAS_DE_BRONCE,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Botas de Bronce',
        lvReq: 38,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 3300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ZAPATOS_DE_JADE,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatos de Jade',
        lvReq: 42,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 3800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ZAPATOS_DE_EXTASIS,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatos de Éxtasis',
        lvReq: 46,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 4300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.BOTAS_DE_NIMBO,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Botas de Nimbo',
        lvReq: 51,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 4800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ZAPATOS_DE_FENIX,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatos de Fénix',
        lvReq: 55,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 5300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ZAPATOS_PAJARO_FUEGO,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatos Pájaro Fuego',
        lvReq: 59,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 5800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ZAPATOS_DE_LA_EUFORIA,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatos de la Euforia',
        lvReq: 65,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 6300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.BOTAS_DE_GLORIA,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Botas de Gloria',
        lvReq: 65,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 6300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.ZAPATOS_PIRICOS,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Zapatos píricos',
        lvReq: 75,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'botas',
        maxSlots: 0,
        especial: false,
        price: 6800,
        slot: 0
    }),
]