import { IdItem } from "netim2-shared";
import { CoreImplicitItem } from "src/modules/item/types/const/scaling/core-equip-item.type";

export const PENDIENTE_SCALING: CoreImplicitItem[] = [
    {
        idItems: [IdItem.PENDIENTES_DE_MADERA],
        implicitBonus: [
            {
                type: 'plane',
                bonusRefKey: 'DEX',
                origin: 'configured',
                patternScale: 'scale_to_10'
            }
        ]
    },
    {
        idItems: [IdItem.PENDIENTES_DE_COBRE],
        implicitBonus: []
    },
    {
        idItems: [IdItem.PENDIENTES_DE_PLATA],
        implicitBonus: []
    },
    {
        idItems: [IdItem.PENDIENTES_DE_ORO],
        implicitBonus: []
    },
    {
        idItems: [IdItem.PENDIENTE_DE_JADE],
        implicitBonus: []
    },
    {
        idItems: [IdItem.PENDIENTES_DE_EBANO],
        implicitBonus: []
    },
    {
        idItems: [IdItem.PENDIENTES_DE_PERLAS],
        implicitBonus: []
    },
    {
        idItems: [IdItem.PENDIENTES_DE_ORO_BLANCO],
        implicitBonus: []
    },
    {
        idItems: [IdItem.PENDIENTES_DE_CRISTAL],
        implicitBonus: []
    },
    {
        idItems: [IdItem.PENDIENTES_DE_AMATISTA],
        implicitBonus: []
    },
    {
        idItems: [IdItem.PENDIENTES_LAGR_CIELO],
        implicitBonus: []
    },
]