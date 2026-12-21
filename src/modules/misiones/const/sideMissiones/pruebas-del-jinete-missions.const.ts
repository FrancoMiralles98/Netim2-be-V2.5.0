import { IdItem, IdMob, IdMissionsList } from 'netim2-shared';
import type { CatalogMission } from '../../types/mission-api.types';

/** Preparativos y prueba del jinete; la misión previa aparece primero cuando comparten nivel. */
export const PRUEBAS_DEL_JINETE_MISSIONS: readonly CatalogMission[] = [
    {
        id: IdMissionsList.PREPARATIVOS_DE_UN_CABALLERO,
        name: "Preparativos de un Caballero",
        description: "Antes de que te den una prueba a tu medida para poder montar, hay un viejo anciano en las afueras de la ciudad, capaz ya te lo cruzaste. Este viejo sabio sabe como abrir ciertas compuertas para entrar en lugares muy peligrosos, y creo que ese será la prueba definitoria para saber que sos digno de un corcel. El clan de los Eil Blancos esta muy debilitado , en gran medida gracias a vos, pero siguen queriendo recuperarse y volver a ser lo que alguna vez fueron a toda costa, este anciano esta teniendo muchos problemas con ellos, despeja la zona y te dare la llave para que puedas realizar la prueba final. ",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 25 },
        rewards: [
            {
                type: 'item', itemId: IdItem.ESPADA, rewardOptions: { type: 'equip', superficial: { upgradeLv: 2 } }
            },
            {
                type: 'exp', amount: 10000
            },
            {
                type: 'yang', amount: 10000
            }
        ],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.COMANDANTE_BLANCO_DE_EID] }, quantity: 4 },
                { id: 2, type: "hunt", target: { mobIds: [IdMob.ARQUERO_BLANCO_DEL_EID] }, quantity: 4 },
                { id: 3, type: "hunt", target: { mobIds: [IdMob.SOLDADO_BLANCO_DE_EIL] }, quantity: 4 },
            ]
        }],
    },
    {
        id: IdMissionsList.PRUEBA_DEL_JINETE_I_EL_SENOR_MONO,
        name: "Prueba del Jinete I: El Señor Mono",
        description: "Has crecido mucho desde que te vi por primera vez. Ahora llegas al cruce donde un guerrero se convierte en caballero: no bastan deseos ni buenas intenciones; se exige temple, puntería y corazón.La prueba que te propongo es simple en enunciado y brutal en ejecución: derrota al Señor Mono. Es una criatura astuta y veloz, conocida por sus brincos impredecibles, su uso de trampas y su desprecio por las reglas del combate honorable. No todos los que lo enfrentan vuelven.Si lo vences y traes pruebas de tu victoria, te será concedido el derecho de montar un corcel: a partir de entonces podrás usar caballo en tus viajes y en combate montado, un honor que eleva a cualquier soldado.No busques atajos ni trampas sucias. Esta no es una cacería por botín: es una prueba de nobleza. Demuestra que mereces el emblema del jinete y regresa con la talla del Señor Mono o su estandarte desgarrado.Ve con valor. Si triunfas, tu camino habrá cambiado para siempre.",
        category: "side",
        owner: "capitan",
        note: "Al completar esta mision podras usar un caballo como montura",
        prerequisites: { minLevel: 25, claimedMissionIds: [IdMissionsList.PREPARATIVOS_DE_UN_CABALLERO] },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.SENOR_MONO] }, quantity: 1 },
            ]
        }],
    },
];
