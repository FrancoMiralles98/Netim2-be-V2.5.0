import { allFullNameBonusList, IdItem, IdMissionsList, IdMob } from 'netim2-shared';
import type { CatalogMission } from '../types/mission-api.types';

export const TUTORIAL_MISSIONS: readonly CatalogMission[] = [
    {
        id: IdMissionsList.NOMBRE_TUTORIAL_1,
        name: "Un nuevo comienzo",
        description: "Escucha bien, recluta. No llevas mucho tiempo en esta ciudad, pero ya habrás notado que algo anda mal en estas tierras. Los Netims han comenzado a surgir de la nada, como gotas de agua que caen del cielo, y su presencia corrompe todo lo que toca. No solo quiebran la calma de la tierra… también trastornan a las criaturas que habitan en ella. Los perros salvajes, que antes vagaban sin ser más que una molestia menor, ahora se han vuelto agresivos, rabiosos y hambrientos de sangre. Antes de confiarte tareas mayores, quiero que salgas de las murallas y te enfrentes a ellos. Ve, limpia los alrededores de estas bestias y vuelve con prueba de tu cacería. Considera esto tu bautismo, muchacho… si no puedes con unos perros trastornados, jamás estarás listo para encarar lo que los Netims han traído consigo.",
        category: "tutorial",
        owner: "capitan",
        sequentialSteps: true,
        prerequisites: { minLevel: 1 },
        rewards: [
            { type: 'yang', amount: 500 },
            { type: 'exp', amount: 140 },
            { type: 'item', itemId: IdItem.POCION_ROJA_P, rewardOptions: { type: 'generic_utility', cantidad: 10 } }
        ],
        steps: [
            {
                id: 1,
                objectives: [{
                    id: 1,
                    type: 'action',
                    action: {
                        event: 'item_equipped',
                        shortDescription: 'Equípate un arma',
                    },
                    quantity: 1,
                }],
            },
            {
                id: 2,
                objectives: [{
                    id: 2,
                    type: 'hunt',
                    target: { mobIds: [IdMob.PERRO_SALVAJE] },
                    quantity: 1,
                }],
            },
            {
                id: 3,
                objectives: [{
                    id: 3,
                    type: 'action',
                    action: {
                        event: 'character_healed',
                        shortDescription: 'Recupera vida después del combate',
                    },
                    quantity: 1,
                }],
            },
        ],
    },
    {
        id: IdMissionsList.NOMBRE_TUTORIAL_2,
        name: "Conócete a ti mismo",
        description: "Has ganado experiencia, recluta, y con ella llegan los puntos que podrás invertir en tus propias estadísticas. Escoge bien dónde los colocas: cada punto puede marcar la diferencia entre la victoria y la derrota. Recuerda que no todas las razas ni todas las especialidades brillan en lo mismo; un guerrero puede necesitar más fuerza o resistencia, mientras que un mago sabrá sacarle provecho a la inteligencia o la agilidad. Piensa en tu camino, en quién quieres llegar a ser, y gasta esos puntos con sabiduría. Un buen soldado no solo entrena su cuerpo… también aprende a conocerse a sí mismo",
        category: "tutorial",
        owner: "capitan",
        shortDescription: "Sube 1 punto a uno de tus atributos",
        note: "En la ventana de General del Perfil, estara la sección Atributos, donde podras utilizar tus puntos para subir las estadisticas a tu personaje.",
        prerequisites: { claimedMissionIds: [IdMissionsList.NOMBRE_TUTORIAL_1] },
        rewards: [
            {
                type: 'item', itemId: IdItem.POCION_ROJA_P, rewardOptions: { type: 'generic_utility', cantidad: 10 }
            },
            {
                type: 'item', itemId: IdItem.ESCUDO_DE_BATALLA,
            },
            { type: 'yang', amount: 750 },
            { type: 'exp', amount: 150 },
        ],
        steps: [
            {
                id: 1,
                objectives: [{
                    id: 2,
                    type: 'hunt',
                    target: { mobIds: [IdMob.PERRO_SALVAJE] },
                    quantity: 2,
                }],
            },
            {
                id: 2, objectives: [
                    { id: 1, type: "action", action: { event: "attribute_point_allocated", shortDescription: "Sube 1 punto a uno de tus atributos" }, quantity: 1 },
                ]
            },

        ],
    },
    {
        id: IdMissionsList.NOMBRE_TUTORIAL_3,
        name: "Consejos del herrero",
        description: "tutorial del herrero",
        category: "tutorial",
        owner: "herrero",
        prerequisites: { claimedMissionIds: [IdMissionsList.NOMBRE_TUTORIAL_2] },
        rewards: [
            {
                type: 'item', itemId: IdItem.POCION_ROJA_P, rewardOptions: { type: 'generic_utility', cantidad: 10 }
            },
            {
                type: 'item', itemId: IdItem.BRAZALETE_DE_MADERA, rewardOptions: { type: 'equip', superficial: { upgradeLv: 3 } }
            },
            { type: 'yang', amount: 1500 },
            { type: 'exp', amount: 350 },
        ],
        steps: [
            {
                id: 1, objectives: [
                    { id: 1, type: "action", action: { event: "equipment_upgraded", shortDescription: "Mejora un equipo" }, quantity: 1 },
                ]
            },

        ],
    },
    {
        id: IdMissionsList.NACE_UN_ESPECIALISTA,
        name: "Nace un especialista",
        description: "Veo que ya no eres el mismo novato que llegó tambaleando a esta ciudad. Has alcanzado un nivel en el que debes tomar una decisión importante: elegir tu especialidad. A partir de ahora podrás aprender y utilizar habilidades que marcarán tu estilo de combate. Escoge con cuidado, porque esta elección guiará tu camino como guerrero. No es lo mismo blandir una espada con fuerza bruta que canalizar la magia con precisión… cada senda tiene sus ventajas y sacrificios. Piénsalo bien, discípulo, porque de aquí en adelante empezarás a forjar la verdadera leyenda de tu nombre.",
        category: "tutorial",
        owner: "capitan",
        shortDescription: "Elegí una especialidad.",
        note: "En la ventana de Habilidades podrás seleccionar una especialidad para obtener tus habilidades.",
        prerequisites: { minLevel: 3 },
        rewards: [
            {
                type: 'item', itemId: IdItem.POCION_AZUL_P, rewardOptions: { type: 'generic_utility', cantidad: 10 }
            },
            {
                type: 'item', itemId: IdItem.PENDIENTES_DE_MADERA, rewardOptions: { type: 'equip', superficial: { upgradeLv: 3 } }
            },
            { type: 'yang', amount: 1000 },
            { type: 'exp', amount: 550 },
        ],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "action", action: { event: "skill_upgraded" }, quantity: 1 },
            ]
        }],
    },
    {
        id: IdMissionsList.NOMBRE_TUTORIAL_4,
        name: "Consejos del encantador",
        description: "tutorial del encantador",
        category: "tutorial",
        owner: "encantador",
        prerequisites: { claimedMissionIds: [IdMissionsList.NOMBRE_TUTORIAL_3] },
        rewards: [
            {
                type: 'item', itemId: IdItem.POCION_ROJA_P, rewardOptions: { type: 'generic_utility', cantidad: 10 }
            },
            {
                type: 'item', itemId: IdItem.POCION_AZUL_P, rewardOptions: { type: 'generic_utility', cantidad: 5 }
            },
            {
                type: 'item', itemId: IdItem.COLLAR_DE_MADERA,
                rewardOptions: {
                    type: 'equip', superficial: { upgradeLv: 3 },
                    bonus: {
                        explicitBonus: [
                            {
                                bonusFullName: allFullNameBonusList.FUERZA_CONTRA_ANIMALES,
                                bonusRef: 'animales',
                                bonusValue: 10,
                                category: { type: 'generic', tier: 1 },
                                displayFormat: 'porcentage',
                                origin: 'configured',
                                effects: {
                                    type: 'stat_modifiers',
                                    operation: 'flat',
                                    target: ['bonus.daño.animales'],
                                }
                            }
                        ]
                    }
                }
            },
            { type: 'yang', amount: 2500 },
            { type: 'exp', amount: 800 },
        ],
        steps: [
            {
                id: 1, objectives: [
                    { id: 1.1, type: "action", action: { event: "item_purchased", shortDescription: "Compra Fuerza Verde para agregar bonus a tu equipo", idItem: IdItem.FUERZA_VERDE }, quantity: 3 },
                ]
            },
            {
                id: 2, objectives: [
                    { id: 2.1, type: "action", action: { event: "equipment_bonus_added", shortDescription: "Añade un bonus a tu equipo" }, quantity: 1 },
                ]
            },
            {
                id: 3, objectives: [
                    { id: 3.1, type: "action", action: { event: "item_purchased", shortDescription: "Compra Magia Verde para cambiar bonus a tu equipo", idItem: IdItem.MAGIA_VERDE }, quantity: 3 },
                ]
            },
            {
                id: 4, objectives: [
                    { id: 4.1, type: "action", action: { event: "equipment_bonus_changed", shortDescription: "Cambia un bonus a tu equipo" }, quantity: 1 },
                ]
            },

        ],
    },
    {
        id: IdMissionsList.NOMBRE_TUTORIAL_5,
        name: "Tutorial orfebrería",
        description: "Tutorial orfebrería",
        category: "tutorial",
        owner: "orfebre",
        shortDescription: "Tutorial orfebrería",
        prerequisites: { claimedMissionIds: [IdMissionsList.NOMBRE_TUTORIAL_4] },
        raceEquipmentReward: [{
            equipmentType: 'armadura',
            grantOn: 'accept',
            lvReq: 1,
            rewardOptions: {
                type: 'equip',
                superficial: { slot: 1 }
            }
        }],
        acceptRewards: [{
            type: 'item',
            itemId: IdItem.FRAGMENTO_SUPERFICIAL_NETIM,
            rewardOptions: {
                type: 'generic_utility',
                cantidad: 2
            }
        }],
        rewards: [
            {
                type: 'item', itemId: IdItem.POCION_ROJA_P, rewardOptions: { type: 'generic_utility', cantidad: 10 }
            },
            {
                type: 'item', itemId: IdItem.POCION_AZUL_P, rewardOptions: { type: 'generic_utility', cantidad: 5 }
            },
            { type: 'yang', amount: 1900 },
            { type: 'exp', amount: 800 },
        ],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "action", action: { event: "try_equipment_stone_added" }, quantity: 1 },
            ]
        }],
    },
];
