import { IdItem } from "netim2-shared";
import { CoreImplicitItem } from "src/modules/item/types/const/scaling/core-equip-item.type";

export const PIEDRAS_SCALING: CoreImplicitItem[] = [
    {
        idItems: [IdItem.PIEDRA_DE_INTELIGENCIA],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'INT',
                patternScale: 'piedra_scale_to_10',
                origin: 'configured',
            }
        ]
    },
    {
        idItems: [IdItem.PIEDRA_DE_IRA],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'va',
                origin: 'configured',
                patternScale: 'piedra_scale_to_15',
            }
        ]
    },
    {
        idItems: [IdItem.PIEDRA_DEF_CAMPANA],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'def_campana',
                origin: 'configured',
                patternScale: 'piedra_scale_to_20',
            }
        ]
    },
    {
        idItems: [ IdItem.PIEDRA_DEF_DAGA],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'def_daga',
                origin: 'configured',
                patternScale: 'piedra_scale_to_20',
            }
        ]
    },
    {
        idItems: [IdItem.PIEDRA_CONTRA_CHAMANES],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'chaman',
                origin: 'configured',
                patternScale: 'piedra_scale_to_25',
            }
        ]
    },

]
