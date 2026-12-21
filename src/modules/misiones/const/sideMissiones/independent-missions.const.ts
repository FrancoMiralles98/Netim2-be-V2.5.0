import { IdItem, IdMob, IdMissionsList } from 'netim2-shared';
import type { CatalogMission } from '../../types/mission-api.types';

/** Misiones secundarias independientes ordenadas por nivel mínimo. */
export const INDEPENDENT_SIDE_MISSIONS: readonly CatalogMission[] = [
    {
        id: IdMissionsList.CONOCE_A_TU_ENEMIGO,
        name: "Conoce a tu Enemigo",
        description: "Guerrero, el Encantador ha tenido una idea... arriesgada, pero podría cambiar el rumbo de esta guerra. Según él, la energía que emanan las piedras Netim no solo destruye: también transforma. Si logramos comprender cómo se libera y se comporta, tal vez podamos aprovecharla para mejorar nuestro equipamiento.El Encantador cree que puede purificar y canalizar parte de ese poder oscuro, reforzando las armas y armaduras de nuestras tropas sin que sus portadores sean corrompidos… o al menos, no del todo. No te voy a mentir: es peligroso. Pero si funciona, podríamos tener una ventaja decisiva.Tu misión es destruir unos Netim. Queremos observar cómo libera su energía, cómo reacciona el entorno, y qué rastro deja tras su colapso. Cada detalle cuenta.Lleva cuidado, soldado. Nadie sabe con certeza qué ocurre cuando una de esas piedras se rompe del todo. Pero si sobrevives… el Encantador tendrá lo que necesita para comenzar sus experimentos, y quizás demos el primer paso hacia un poder que hasta ahora solo los Netims comprenden.",
        category: "side",
        owner: "capitan",
        note: "En el encantador, con ciertos materiales, puedes agregar y cambiar bonus a tu equipo, para hacerlo más poderoso.",
        prerequisites: { minLevel: 5 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.NETIM_DE_DOLOR] }, quantity: 2 },
            ]
        }],
    },
    {
        id: IdMissionsList.INGREDIENTE_PARA_MEDICINA,
        name: "Ingrediente para Medicina",
        description: "Desde que las Rocas Netim cayeron, una plaga se ha extendido por los pueblos cercanos. Nuestros médicos trabajan sin descanso para hallar una cura, pero se enfrentan a un problema crítico: nos falta un ingrediente esencial.Fuera de la aldea los animales se han vuelto salvajes y no podemos movernos con libertad. Necesitamos a alguien valiente que pueda atravesar esos territorios y traer lo que necesitamos.Tu objetivo es claro: consigue Bilis de oso. Son criaturas fuertes y esquivas, pero su órgano es vital para la medicina que podría salvar muchas vidas.Vuelve con él intacto y rápido. Cada minuto cuenta; mientras más tardes, más se propaga la enfermedad. Haz esto, aventurero… y podrás mirar a los aldeanos a los ojos sabiendo que ayudaste a salvarlos.",
        category: "side",
        owner: "tienda_general",
        prerequisites: { minLevel: 9 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "collect", itemId: IdItem.BILIS_DE_OSO, quantity: 1, mode: "inventory", consumeOnClaim: true },
            ]
        }],
    },
    {
        id: IdMissionsList.SUMINISTROS_PERDIDOS,
        name: "Suministros Perdidos",
        description: "Tenemos un problema urgente: el puesto de vigilancia nos ha informado que han robado la comida. Sin provisiones, nuestros soldados no podrán mantenerse fuertes y alertas.Para remediarlo, necesitamos algo poco común pero extremadamente nutritivo: hígados de tigre. Sí, suena salvaje, pero cada uno contiene la energía que nuestros hombres necesitan para mantenerse en pie durante las patrullas y combates.Tu misión es clara: adéntrate en el territorio de los tigres, caza los suficientes para abastecer a nuestras tropas y regresa con ellos intactos. No subestimes a las bestias: son rápidas, fuertes y territoriales.Cada hígado que traigas mantiene a un soldado vivo y fuerte. Cada minuto que tardes es comida que no llega. Ve con decisión y precisión, aventurero.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 17 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "collect", itemId: IdItem.HIGADO_DE_TIGRE, quantity: 2, mode: "inventory", consumeOnClaim: true },
            ]
        }],
    },
    {
        id: IdMissionsList.MI_JUNG_DE_LOS_EIDS_BLANCOS,
        name: "Mi-Jung de los Eids Blancos",
        description: "¿Te atreves a perseguir a Mi-Jung? Buena. Ella y sus cortesanos del Eid Blanco nos han hecho pagar cada patrulla. Nos cuesta proteger la aldea cuando una de sus líderes siembra terror como una sombra que nunca se apaga.Mi-Jung no es una soldado común: se mueve rápido, conoce los atajos y utiliza emboscadas para dividir y quebrar a sus enemigos. Si la dejamos libre, seguirá golpeando a los inocentes y desmoralizando a nuestras tropas.Quiero que la encuentres y la elimines. No es necesario tomarla viva. Trae pruebas de su caída —su estandarte rasgado o el broche con su emblema— para que nadie diga que fue una fábula.Ten cuidado con civiles y con las emboscadas: ella prefiere el caos al enfrentamiento honorable. Haz esto con decisión. Si Mi-Jung cae, respiraremos un poco más tranquilos. Ve y acaba con esa sombra.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 23 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.MI_JUNG] }, quantity: 1 },
            ]
        }],
    },
    {
        id: IdMissionsList.LA_CAIDA_DE_EUN_JUNG,
        name: "La Caída de Eun-Jung",
        description: "Eun-Jung representa la punta de lanza del Eid Blanco: no es una simple comandanta, es la chispa que mantiene unido a su ejército. Si cae, su gente perderá el rumbo.El resto de sus tropas pueden ser derrotadas con tiempo y orden; ella no. Eun-Jung tiene mente fría, mano rápida y seguidores que morirían por ella. No será un encuentro limpio ni breve.Tu orden es clara: entra en su campamento, encuentra a Eun-Jung y mátala. No la tomes prisionera. Trae pruebas de su muerte —su estandarte o su sello— para que nadie pueda decir que fue una invención.Hazlo con decisión. Si ella cae, el Eid Blanco quedará tambaleando y nosotros podremos aplastar al resto más fácilmente. El destino de la región está en tus manos. Ve y termina lo que empezamos.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 25 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "hunt", target: { mobIds: [IdMob.EUN_JUNG] }, quantity: 1 },
            ]
        }],
    },
    {
        id: IdMissionsList.EL_PIN_PERDIDO,
        name: "El Pin Perdido",
        description: "Escucha, aventurero… no es el fin del mundo, pero para alguien como este comerciante, esto es serio. Estuvo fuera un momento y alguien le ha robado un pin muy especial, un regalo de su padre. Y parece que podrían faltar otras cosas también.Los rumores apuntan a un herrero que alguna vez mencionó que le gustaba el pin… ¿coincidencia? Puede ser, pero no podemos ignorarlo.Necesito que vayas, revises su taller, encuentres el pin y cualquier otra cosa que haya sido tomada. Si descubres pruebas de quién lo tomó, tráelas también.No es una misión de vida o muerte, pero para él… es todo su mundo. Hazlo rápido y limpio, y te ganarás su gratitud… y quizás un pequeño obsequio extra.",
        category: "side",
        owner: "capitan",
        prerequisites: { minLevel: 28 },
        rewards: [],
        steps: [{
            id: 1, objectives: [
                { id: 1, type: "collect", itemId: IdItem.HORQUILLA_ORNAMENTAL, quantity: 1, mode: "inventory", consumeOnClaim: true },
            ]
        }],
    },
];
