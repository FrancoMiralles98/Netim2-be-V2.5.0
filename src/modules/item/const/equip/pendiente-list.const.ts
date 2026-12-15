import { EquipType, IdItem } from "netim2-shared";
import { createEquipItem } from "../../factories/item-builder";


export const PENDIENTE_LIST: EquipType[] = [
    createEquipItem({
        idItem: IdItem.PENDIENTES_DE_MADERA,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendientes de Madera',
        lvReq: 1,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.PENDIENTES_DE_COBRE,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendientes de Cobre',
        lvReq: 8,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.PENDIENTES_DE_PLATA,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendientes de Plata',
        lvReq: 15,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 1300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.PENDIENTES_DE_ORO,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendientes de Oro',
        lvReq: 22,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 1800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.PENDIENTE_DE_JADE,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendiente de Jade',
        lvReq: 28,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 2300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.PENDIENTES_DE_EBANO,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendientes de Ébano',
        lvReq: 33,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 2800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.PENDIENTES_DE_PERLAS,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendientes de Perlas',
        lvReq: 38,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 3300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.PENDIENTES_DE_ORO_BLANCO,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendientes de Oro Blanco',
        lvReq: 42,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 3800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.PENDIENTES_DE_CRISTAL,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendientes de Cristal',
        lvReq: 46,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 4300,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.PENDIENTES_DE_AMATISTA,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendientes de Amatista',
        lvReq: 50,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 4800,
        slot: 0
    }),

    createEquipItem({
        idItem: IdItem.PENDIENTES_LAGR_CIELO,
        restricted: ["guerrero", "ninja", "sura", "chaman"],
        name: 'Pendientes Lágr. Cielo',
        lvReq: 54,
        size: { rows: 1, cols: 1 },
        sub_type_equip: 'pendiente',
        maxSlots: 0,
        especial: false,
        price: 5300,
        slot: 0
    }),
]