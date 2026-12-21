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
        idItems: [IdItem.PIEDRA_DEF_DAGA],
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
        idItems: [
            IdItem.PIEDRA_CONTRA_CHAMANES,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'chaman',
                origin: 'configured',
                patternScale: 'piedra_scale_to_25',
            }
        ]
    },
    {
        idItems: [IdItem.PIEDRA_DE_VIDA],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'hp',
                origin: 'configured',
                patternScale: 'piedra_scale_to_25',
                multiplicateValue: 100
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_CONTRA_GUERREROS,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'guerrero',
                origin: 'configured',
                patternScale: 'piedra_scale_to_25',
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_CONTRA_SURAS,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'sura',
                origin: 'configured',
                patternScale: 'piedra_scale_to_25',
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_CONTRA_NINJAS,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'ninja',
                origin: 'configured',
                patternScale: 'piedra_scale_to_25',
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_DE_RAPIDEZ,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'va',
                origin: 'configured',
                patternScale: 'piedra_scale_to_40',
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_DE_DUREZA,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'def',
                origin: 'configured',
                patternScale: 'piedra_scale_to_25',
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_DE_EVITAR_FLECHAS,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'bloquear_ataques',
                origin: 'configured',
                patternScale: 'piedra_scale_to_10',
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_DE_HECHIZOS,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'vh',
                origin: 'configured',
                patternScale: 'piedra_scale_to_30',
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_DE_GOLPES_MORTALES,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'critico',
                origin: 'configured',
                patternScale: 'piedra_scale_to_10',
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_DE_OBSIDIANA,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'monstruos',
                origin: 'configured',
                patternScale: 'piedra_scale_to_10',
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_PENETRANTE,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'penetracion',
                origin: 'configured',
                patternScale: 'piedra_scale_to_10',
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_ECLIPSE,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'mana',
                origin: 'configured',
                patternScale: 'piedra_scale_to_10',
                multiplicateValue: 100
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_CRANEO_INCENDIADA,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'bonus_fuego',
                origin: 'configured',
                patternScale: 'piedra_scale_to_10',
                multiplicateValue: 30
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_CRANEO_ENVENENADA,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'bonus_veneno',
                origin: 'configured',
                patternScale: 'piedra_scale_to_10',
                multiplicateValue: 30
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_CRANEO_SANGRIENTADA,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'bonus_sangrado',
                origin: 'configured',
                patternScale: 'piedra_scale_to_10',
                multiplicateValue: 30
            }
        ]
    },
    {
        idItems: [
            IdItem.PIEDRA_LAGRIMA_DE_LA_LUNA,
        ],
        implicitBonus: [
            {
                type: 'piedra',
                bonusRefKey: 'regen_mana',
                origin: 'configured',
                patternScale: 'piedra_scale_to_50',
            }
        ]
    },

]
