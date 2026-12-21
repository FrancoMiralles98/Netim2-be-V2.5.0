import { ChestType, IdItem } from "netim2-shared";
import { createChestItem } from "src/modules/item/factories/item-builder";


export const CHEST_LIST: ChestType[] = [
    createChestItem({
        idItem: IdItem.CAJA_DE_HABILIDADES_DE_GUERRERO,
        name: 'Caja de Habilidades de Guerrero',
        description: 'Una caja que en su interior puede tener las lecturas para el aprendizaje de una habilidad.',
        maxCantidad: 20,
        price: 1000,
        rewardConfig: 'pick',
        pickCount: 3,
        rewards: [
            {
                type_reward: 'item',
                idItem: IdItem.ESPADA,
                rewardOptions: {
                    type: 'equip',
                    superficial: {
                        itemLv: 100
                    }
                },
                weight: 1
            },
            {
                type_reward: 'item',
                idItem: IdItem.PERGAMINO_DE_UNION_V1,
                weight: 1,
            },
            {
                type_reward: 'item',
                idItem: IdItem.PERGAMINO_DE_SEPARACION_V1,
                weight: 1,
            },
            {
                type_reward: 'item',
                idItem: IdItem.BOLA_BENDICION,
                weight: 1,
                rewardOptions: { type: 'generic_utility', cantidad: 2 }

            },
            {
                type_reward: 'item',
                idItem: IdItem.MINERAL_DE_HIERRO_MAGICO,
                weight: 1,
                rewardOptions: { type: 'generic_utility', cantidad: 5 }
            },
            {
                type_reward: 'item',
                idItem: IdItem.LIBRO_DE_BERSEK,
                weight: 1,
                rewardOptions: { type: 'generic_utility', cantidad: 20 }
            }
        ],
    }),
    createChestItem({
        idItem: IdItem.CAJA_DE_HABILIDADES_DE_SURA,
        name: 'Caja de Habilidades de Sura',
        description: 'Una caja que en su interior puede tener las lecturas para el aprendizaje de una habilidad.',
        maxCantidad: 20,
        price: 1000,
        rewardConfig: 'all',
        rewards: [{
            type_reward: 'item',
            idItem: IdItem.ESPADA,
            weight: 1
        },
        {
            type_reward: 'item',
            idItem: IdItem.ESCUDO_DE_BATALLA,
            weight: 1
        },],
    }),
    createChestItem({
        idItem: IdItem.CAJA_DE_HABILIDADES_DE_NINJA,
        name: 'Caja de Habilidades de Ninja',
        description: 'Una caja que en su interior puede tener las lecturas para el aprendizaje de una habilidad.',
        maxCantidad: 20,
        price: 1000,
        rewardConfig: 'random',
        allowBulkOpen: false,
        rewards: [],
    }),
    createChestItem({
        idItem: IdItem.CAJA_DE_HABILIDADES_DE_CHAMAN,
        name: 'Caja de Habilidades de Chaman',
        description: 'Una caja que en su interior puede tener las lecturas para el aprendizaje de una habilidad.',
        maxCantidad: 20,
        price: 1000,
        rewardConfig: 'random',
        allowBulkOpen: false,
        rewards: [],
    }),
    createChestItem({
        idItem: IdItem.ALMEJA,
        name: 'Caja de Habilidades de Chaman',
        description: 'Crustáceos con una cáscara bonita. Puede tener una perla en su interior..',
        maxCantidad: 20,
        price: 500,
        rewardConfig: 'random',
        allowBulkOpen: false,
        rewards: [],
    }),
    createChestItem({
        idItem: IdItem.FRAGMENTO_SUPERFICIAL_NETIM,
        name: 'Fragmento Superficial Netim',
        description: 'Un fragmento superficial de una piedra Netim, aún conserva algo de su energia.',
        maxCantidad: 20,
        price: 500,
        rewardConfig: 'random',
        allowBulkOpen: true,
        rewards: [
            {
                type_reward: 'item',
                idItem: IdItem.PIEDRA_DE_VIDA,
                weight: 1,
            },
            {
                type_reward: 'item',
                idItem: IdItem.PIEDRA_CONTRA_GUERREROS,
                weight: 1,
            },
            
        ],
    }),
    createChestItem({
        idItem: IdItem.FRAGMENTO_NUCLEAR_NETIM,
        name: 'Fragmento Nuclear Netim',
        description: 'Un fragmento del nucleo de una piedra Netim, emana mucha energia en su interior.',
        maxCantidad: 20,
        price: 500,
        rewardConfig: 'random',
        allowBulkOpen: false,
        rewards: [],
    }),
    createChestItem({
        idItem: IdItem.TESORO_DE_AVENTURINA,
        name: 'Tesoro de Aventurina',
        description: 'En su interior se guarda un preciado item.',
        maxCantidad: 20,
        price: 500,
        rewardConfig: 'random',
        allowBulkOpen: false,
        rewards: [],
    }),
    createChestItem({
        idItem: IdItem.TESORO_DE_AUREOLINA,
        name: 'Tesoro de Aventurina',
        description: 'En su interior se guarda un preciado item.',
        maxCantidad: 20,
        price: 500,
        rewardConfig: 'random',
        allowBulkOpen: false,
        rewards: [],
    }),
    createChestItem({
        idItem: IdItem.TESORO_ESTRELLADO,
        name: 'Tesoro Estrellado',
        description: 'En su interior se guarda un preciado item.',
        maxCantidad: 20,
        price: 500,
        rewardConfig: 'random',
        allowBulkOpen: false,
        rewards: [],
    }),
]
