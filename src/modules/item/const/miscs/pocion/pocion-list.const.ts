import { IdItem, PocionType } from "netim2-shared";
import { createPocionItem } from "src/modules/item/factories/item-builder";


export const POCION_LIST: PocionType[] = [
    createPocionItem({
        potionType: 'normal',
        name: 'Poción Roja(P)',
        maxCantidad: 200,
        effect: [{ resource: 'hp', amount: 300 }],
        price: 25,
        description: '',
        idItem: IdItem.POCION_ROJA_P,
        itemDropConfig: {
            drop_tag: ['generic_utility'],
            source: ['mob_drop', 'netim_drop', 'shop'],
            mobLv: { min: 1, max: 14 },
            weight: 'COMMON',
            quantity: { min: 1, max: 20, scaleWithMobLv: true },
            levelScaling: {
                startLv: 5,
                maxBonusLv: 10,
                maxMultiplier: 1.3
            }
        }
    }),
    createPocionItem({
        potionType: 'normal',
        name: 'Poción Roja(M)',
        maxCantidad: 200,
        effect: [{ resource: 'hp', amount: 700 }],
        price: 50,
        description: '',
        idItem: IdItem.POCION_ROJA_M,
        itemDropConfig: {
            drop_tag: ['generic_utility'],
            source: ['mob_drop', 'netim_drop', 'shop'],
            mobLv: { min: 15, max: 30 },
            weight: 'COMMON',
            quantity: { min: 1, max: 20, scaleWithMobLv: true },
            levelScaling: {
                startLv: 5,
                maxBonusLv: 10,
                maxMultiplier: 1.3
            }
        }
    }),
    createPocionItem({
        potionType: 'normal',
        name: 'Poción Roja(G)',
        maxCantidad: 200,
        effect: [{ resource: 'hp', amount: 1500 }],
        price: 100,
        description: '',
        idItem: IdItem.POCION_ROJA_G,
    }),
    createPocionItem({
        potionType: 'normal',
        name: 'Poción Roja(XXL)',
        maxCantidad: 200,
        effect: [{ resource: 'hp', amount: 3500 }],
        price: 200,
        description: '',
        idItem: IdItem.POCION_ROJA_XXL,
    }),
    createPocionItem({
        potionType: 'normal',
        name: 'Poción Roja (T)',
        maxCantidad: 200,
        effect: [{ resource: 'hp', amount: 7000 }],
        price: 350,
        description: '',
        idItem: IdItem.POCION_ROJA_T,
    }),
    createPocionItem({
        potionType: 'normal',
        name: 'Poción Azul (P)',
        maxCantidad: 200,
        effect: [{ resource: 'mana', amount: 100 }],
        price: 350,
        description: '',
        idItem: IdItem.POCION_AZUL_P,
    }),
    createPocionItem({
        potionType: 'normal',
        name: 'Poción Azul (M)',
        maxCantidad: 200,
        effect: [{ resource: 'mana', amount: 300 }],
        price: 350,
        description: '',
        idItem: IdItem.POCION_AZUL_M,
    }),
    createPocionItem({
        potionType: 'normal',
        name: 'Poción Azul (G)',
        maxCantidad: 200,
        effect: [{ resource: 'mana', amount: 700 }],
        price: 350,
        description: '',
        idItem: IdItem.POCION_AZUL_G,
    }),

]