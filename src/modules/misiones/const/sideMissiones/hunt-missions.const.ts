import { IdItem, IdMob, IdMissionsList } from 'netim2-shared';
import type { CatalogMission } from '../../types/mission-api.types';

/** Misiones de caza ordenadas por nivel mínimo. */
export const HUNT_MISSIONS: readonly CatalogMission[] = [
    {
        id: IdMissionsList.MISION_DE_CAZA_1,
        name: "Misión de Caza 1",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 2 },
        rewards: [
            {
                type: 'item', itemId: IdItem.POCION_ROJA_P, rewardOptions: { type: 'generic_utility', cantidad: 20 }
            },
            { type: 'yang', amount: 2000 },
            { type: 'exp', amount: 800 },
        ],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.PERRO_SALVAJE] }, quantity: 5 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_2,
        name: "Misión de Caza 2",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 4 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.LOBO_ALFA] }, quantity: 4 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_3,
        name: "Misión de Caza 3",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 6 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.JABALI] }, quantity: 3 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_4,
        name: "Misión de Caza 4",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 8 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.JABALI] }, quantity: 3 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.OSO] }, quantity: 2 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_5,
        name: "Misión de Caza 5",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 10 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.JABALI] }, quantity: 4 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_6,
        name: "Misión de Caza 6",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 12 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.OSO] }, quantity: 6 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_7,
        name: "Misión de Caza 7",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 14 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.MU_RANG] }, quantity: 3 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.OSO] }, quantity: 4 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_8,
        name: "Misión de Caza 8",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 16 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.LOBO_ALFA_GRIS_MALDITO] }, quantity: 7 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_9,
        name: "Misión de Caza 9",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 18 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.TIGRE] }, quantity: 8 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_10,
        name: "Misión de Caza 10",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 20 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.SOLDADO_BLANCO_DE_EIL] }, quantity: 6 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.ARQUERO_BLANCO_DEL_EID] }, quantity: 6 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_11,
        name: "Misión de Caza 11",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 22 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.SOLDADO_BLANCO_DE_EIL] }, quantity: 5 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.ARQUERO_BLANCO_DEL_EID] }, quantity: 5 },
                { id: 3, type: "hunt", target: { mobIds: [IdMob.COMANDANTE_BLANCO_DE_EID] }, quantity: 3 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_12,
        name: "Misión de Caza 12",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 24 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.COMANDANTE_BLANCO_DE_EID] }, quantity: 11 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_13,
        name: "Misión de Caza 13",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 26 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.TIGRE_BLANCO_MALDITO] }, quantity: 8 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.EUN_JUNG] }, quantity: 5 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_14,
        name: "Misión de Caza 14",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 28 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.EUN_JUNG] }, quantity: 9 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.SE_RANG] }, quantity: 9 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_15,
        name: "Misión de Caza 15",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 30 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.SOLDADO_DE_INFANTERIA_SALVAJE] }, quantity: 17 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_16,
        name: "Misión de Caza 16",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 32 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.ARQUERO_DEL_HURACAN_OSCURO] }, quantity: 12 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.EXPLORADOR_ORCO] }, quantity: 8 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_17,
        name: "Misión de Caza 17",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 34 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.SECUAZ_SALVAJE] }, quantity: 7 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.ORCO_MAGO] }, quantity: 7 },
                { id: 3, type: "hunt", target: { mobIds: [IdMob.ARANA_VENENOSA_VIL] }, quantity: 7 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_18,
        name: "Misión de Caza 18",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 36 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.JOH_HWAN] }, quantity: 8 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.ORCO_GRANDE_OSADO] }, quantity: 8 },
                { id: 3, type: "hunt", target: { mobIds: [IdMob.REY_ESCORPION] }, quantity: 8 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_19,
        name: "Misión de Caza 19",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 38 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.KYUK_JANG] }, quantity: 10 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.LUCHADOR_ORCO_ELITE] }, quantity: 9 },
                { id: 3, type: "hunt", target: { mobIds: [IdMob.REY_ESCORPION] }, quantity: 10 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_20,
        name: "Misión de Caza 20",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 40 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.FANATICO_OSCURO] }, quantity: 8 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.ARAHAN_OSCURO] }, quantity: 8 },
                { id: 3, type: "hunt", target: { mobIds: [IdMob.ESPECIALISTA_BESTIAL] }, quantity: 10 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_21,
        name: "Misión de Caza 21",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 42 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.GRAN_ARAHAN_ELITE] }, quantity: 14 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.MAHON] }, quantity: 13 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_22,
        name: "Misión de Caza 22",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 44 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.TORTURADOR_OSCURO] }, quantity: 13 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.CHOUNG] }, quantity: 13 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_23,
        name: "Misión de Caza 23",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 46 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.ARQUERO_ESCORPION] }, quantity: 12 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.ORCO_NEGRO] }, quantity: 13 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_24,
        name: "Misión de Caza 24",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 48 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.HOMBRE_ESCORPION] }, quantity: 15 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.GIGANTE_ORCO_NEGRO] }, quantity: 12 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_25,
        name: "Misión de Caza 25",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 50 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.ARANA_GARRA_VENENOSA] }, quantity: 10 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.BANDIDO_DEL_DESIERTO] }, quantity: 9 },
                { id: 3, type: "hunt", target: { mobIds: [IdMob.GENERAL_ORCO_GRANDE_OSADO] }, quantity: 11 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_26,
        name: "Misión de Caza 26",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 52 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.SERPIENTE_ESPADACHIN] }, quantity: 13 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.SERPIENTE_ARQUERA] }, quantity: 13 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_27,
        name: "Misión de Caza 27",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 54 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.HIELO_ENCANTADO_MEZQUINO] }, quantity: 20 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_28,
        name: "Misión de Caza 28",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 56 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.HOMBRE_PLAGA_FURIOSO] }, quantity: 14 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.SOLDADO_RANA_ARBOREA] }, quantity: 14 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_29,
        name: "Misión de Caza 29",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 58 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.BICHO_DE_HIELO] }, quantity: 18 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_30,
        name: "Misión de Caza 30",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 60 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.HOMBRE_DEL_SACO] }, quantity: 15 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_31,
        name: "Misión de Caza 31",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 62 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.GENERAL_RANA_TORO] }, quantity: 15 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.LANCERO_PLAGA] }, quantity: 10 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_32,
        name: "Misión de Caza 32",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 64 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.ARQUERO_PLAGA] }, quantity: 13 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.ESPADACHIN_PLAGA] }, quantity: 10 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_33,
        name: "Misión de Caza 33",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 66 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.LIDER_PLAGA] }, quantity: 18 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_34,
        name: "Misión de Caza 34",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 68 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.HOMBRE_DE_HIELO] }, quantity: 17 },
            ]
        }],
    },
    {
        id: IdMissionsList.MISION_DE_CAZA_35,
        name: "Misión de Caza 35",
        description: "Recluta, los Netims están corrompiendo estas tierras más rápido de lo que podemos reaccionar. Criaturas que antes eran escasas ahora se multiplican sin control. Si dejamos que sigan creciendo en número, pronto ni las murallas de la ciudad nos protegerán. Necesito que salgas ahí afuera y reduzcas su población. Según tu nivel actual, habrá distintas bestias que podrás enfrentar… tómalo como un entrenamiento, pero también como tu deber de proteger a esta ciudad. Ve y cumple con tu parte en este equilibrio.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 70 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.GOLEM_DE_HIELO] }, quantity: 17 },
            ]
        }],
    },
];
