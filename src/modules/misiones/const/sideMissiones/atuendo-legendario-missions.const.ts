import { IdItem, IdMissionsList } from 'netim2-shared';
import type { CatalogMission } from '../../types/mission-api.types';

/** Cadena del Atuendo Legendario ordenada por nivel mínimo y progresión. */
export const ATUENDO_LEGENDARIO_MISSIONS: readonly CatalogMission[] = [
    {
        id: IdMissionsList.UN_ATUENDO_LEGENDARIO_I,
        name: "Un Atuendo Legendario I",
        description: "El orfebre de la ciudad está trabajando en algo… diferente. Dice que ha encontrado una manera de canalizar la energía de las piedras Netim sin sucumbir a su corrupción. No sé si creerle del todo, pero si tiene razón, esto podría cambiarlo todo.Para fabricar el atuendo que servirá como conducto, necesita materiales que no se encuentran en cualquier mercado. Su primera petición es simple, aunque peligrosa: piel de lobo.No cualquier piel servirá: debe ser de lobos que hayan estado expuestos a la energía de los Netim. Al parecer, esa influencia deja una textura especial en el pelaje… una especie de resistencia natural a la magia oscura.Ve, caza a esos lobos y tráele las pieles al orfebre. Él se encargará del resto. Si logra dominar ese poder, podríamos tener una oportunidad real contra lo que sea que esté detrás de las piedras Netim.",
        category: "side",
        owner: "orfebre",
        prerequisites: { minLevel: 3 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1.1, type: "collect", itemId: IdItem.PIEL_DE_LOBO, quantity: 1, mode: "inventory", consumeOnClaim: true },
                { id: 1.2, type: "collect", itemId: IdItem.GARRA_DE_LOBO, quantity: 1, mode: "inventory", consumeOnClaim: true },
            ]
        }],
    },
    {
        id: IdMissionsList.UN_ATUENDO_LEGENDARIO_II,
        name: "Un Atuendo Legendario II",
        description: "El orfebre sigue adelante con su ambicioso proyecto: un atuendo capaz de canalizar la energía de las piedras Netim sin ser consumido por ella. Su taller huele a metal, incienso y obsesión… pero no puedo negar que sus progresos son notables.Para la siguiente fase de su trabajo necesita algo más resistente. Dice que las corrientes mágicas que fluyen a través del tejido desgarran los materiales comunes, y solo un tipo de piel puede soportarlas: la Piel de Pie de Oso.Estos osos no son criaturas ordinarias. Son fuertes, lentos, pero casi imposibles de derribar, y su piel posee una densidad fuera de lo común. El orfebre asegura que ese material servirá como base para reforzar las costuras del atuendo, permitiendo que contenga el poder Netim sin que el portador se queme por dentro.Ve, derriba a esas bestias y tráele las pieles. Si logra terminar esta fase, su creación estará un paso más cerca de convertirse en una obra legendaria.",
        category: "side",
        owner: "tienda_armaduras",
        prerequisites: { minLevel: 11, claimedMissionIds: [IdMissionsList.UN_ATUENDO_LEGENDARIO_I] },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "collect", itemId: IdItem.PIEL_DE_PIE_DE_OSO, quantity: 2, mode: "inventory", consumeOnClaim: true },
            ]
        }],
    },
    {
        id: IdMissionsList.UN_ATUENDO_LEGENDARIO_III,
        name: "Un Atuendo Legendario III",
        description: "El orfebre continúa su trabajo en la creación de un atuendo único, capaz de canalizar el poder oculto de las piedras Netim.Para avanzar en esta etapa, necesita materiales más resistentes y con una energía salvaje.Te ha encomendado la tarea de conseguir Piel de Tigre, un recurso raro y peligroso de obtener.Los tigres que poseen estas pieles habitan en zonas profundas de la selva, y enfrentarlos requerirá toda tu preparación y valentía.",
        category: "side",
        owner: "tienda_armaduras",
        prerequisites: { minLevel: 18, claimedMissionIds: [IdMissionsList.UN_ATUENDO_LEGENDARIO_II] },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "collect", itemId: IdItem.PIEL_DE_TIGRE, quantity: 2, mode: "inventory", consumeOnClaim: true },
            ]
        }],
    },
    {
        id: IdMissionsList.UN_ATUENDO_LEGENDARIO_IV_FINAL,
        name: "Un Atuendo Legendario IV: Final",
        description: "El orfebre está a punto de culminar su obra maestra: un atuendo único, capaz de canalizar el poder completo de las piedras Netim.Solo le falta un material legendario, símbolo de pureza y dominio espiritual: la Piel de Tigre Blanco.Obtenerla no será tarea fácil.Se dice que los tigres blancos habitan en los lugares más fríos y sagrados del continente, y que cada uno es guardián de un poder ancestral.Derrotar a uno significará enfrentarse a la fuerza misma de la naturaleza.",
        category: "side",
        owner: "tienda_armaduras",
        prerequisites: { minLevel: 24, claimedMissionIds: [IdMissionsList.UN_ATUENDO_LEGENDARIO_III] },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "collect", itemId: IdItem.PIEL_DE_TIGRE_BLANCO, quantity: 2, mode: "inventory", consumeOnClaim: true },
            ]
        }],
    },
];
