import { UNIQUE_ID_SKILLS } from "netim2-shared";
import { StructureSkillScaling } from "../../types/structureSkillScaling.types";


export const GUERRERO_SKILLS_SCALING: StructureSkillScaling = {
    Corporal: {
        [UNIQUE_ID_SKILLS.CORTE_DE_TRES_MANERAS]: {
            type: 'damage',
            components: {
                damage: {
                    type: 'damage',
                    range: {
                        min: {
                            progression: {
                                type: 'per_level', base: 10,
                                perLevel: { N: 10, M: 20, G: 30 }, perfectBonus: 500,
                            },
                            contributions: [
                                {
                                    operation: 'flat', coefficient: 0.70,
                                    source: { type: 'stat', path: 'general.ad.min' },
                                },
                                {
                                    operation: 'increased', coefficient: 0.2,
                                    source: { type: 'attribute', attribute: 'DEX' },
                                },
                                {
                                    operation: 'increased', coefficient: 0.1,
                                    source: { type: 'attribute', attribute: 'STR' },
                                }
                            ],
                        },
                        max: {
                            progression: {
                                type: 'per_level', base: 15,
                                perLevel: { N: 10, M: 20, G: 30 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 0.70,
                                source: { type: 'stat', path: 'general.ad.max' },
                            },
                            {
                                operation: 'increased', coefficient: 0.2,
                                source: { type: 'attribute', attribute: 'DEX' },
                            },
                            {
                                operation: 'increased', coefficient: 0.1,
                                source: { type: 'attribute', attribute: 'STR' },
                            }
                            ],
                        },
                    },
                },
                damageType: 'ad',
                tags: [],
            },
            cd: { onActivate: { progression: { type: 'constant', value: 20 } } },
            mana: {
                type: 'instant',
                amount: {
                    progression: {
                        type: 'per_level', base: 5,
                        perLevel: { N: 2, M: 4, G: 5 }, perfectBonus: 200,
                    },
                },
            },
            hitModifiers: {
                type: 'chance_multi_hit',
                chance: {
                    progression: {
                        type: 'per_level',
                        base: 70,
                        perLevel: {
                            N: 1,
                            G: 1,
                            M: 1
                        },

                    },
                },
                damageMultiplierPerHit: {
                    progression: {
                        type: 'per_level',
                        base: 0.54,
                        perLevel: {
                            G: 0.005,
                            M: 0.005,
                            N: 0.005
                        },
                        perfectBonus: 0.10
                    }
                },
                hits: {
                    progression: {
                        type: 'constant',
                        value: 3
                    }
                },
            },
            statusEffects: [{
                effectId: 'sangrado',
                chance: {
                    progression: {
                        type: 'per_level',
                        base: 30,
                        perLevel: {
                            N: 1,
                            M: 2,
                            G: 3
                        },
                        perfectBonus: 10
                    }
                },
            }]
        },
        [UNIQUE_ID_SKILLS.ROCIADA]: {
            type: 'damage',
            components: {
                damage: {
                    type: 'damage',
                    range: {
                        min: {
                            progression: {
                                type: 'per_level', base: 10,
                                perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 500,
                            },

                            contributions: [
                                {
                                    operation: 'flat', coefficient: 1.5,
                                    source: { type: 'stat', path: 'general.ad.min' },
                                },
                                {
                                    operation: 'flat', coefficient: 4,
                                    source: { type: 'stat', path: 'general.vm' },
                                }
                            ],
                        },
                        max: {
                            progression: {
                                type: 'per_level', base: 20,
                                perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [
                                {
                                    operation: 'flat', coefficient: 3,
                                    source: { type: 'stat', path: 'general.ad.max' },
                                },
                                {
                                    operation: 'flat', coefficient: 4,
                                    source: { type: 'stat', path: 'general.vm' },
                                }
                            ],
                        },
                    },
                },
                damageType: 'ad',
                tags: [],


            },
            cd: { onActivate: { progression: { type: 'constant', value: 20 } } },
            mana: {
                type: 'instant',
                amount: {
                    progression: {
                        type: 'per_level', base: 5,
                        perLevel: { N: 2, M: 4, G: 5 }, perfectBonus: 200,
                    },
                },
            },
            statusEffects: [
                {
                    effectId: 'desmayo',
                    chance: {
                        progression: {
                            type: 'constant', value: 100
                        }
                    }
                }
            ]
        },
        [UNIQUE_ID_SKILLS.GIRO_DE_ESPADA]: {
            type: 'damage',
            components: {
                damage: {
                    type: 'damage',
                    range: {
                        min: {
                            progression: {
                                type: 'per_level', base: 10,
                                perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 1.5,
                                source: { type: 'stat', path: 'general.ad.min' },
                            }],
                        },
                        max: {
                            progression: {
                                type: 'per_level', base: 20,
                                perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 3,
                                source: { type: 'stat', path: 'general.ad.max' },
                            }],
                        },
                    },
                },
                damageType: 'ad',
                tags: [],
            },
            cd: { onActivate: { progression: { type: 'constant', value: 20 } } },
            mana: {
                type: 'instant',
                amount: {
                    progression: {
                        type: 'per_level', base: 5,
                        perLevel: { N: 2, M: 4, G: 5 }, perfectBonus: 200,
                    },
                },
            },
        },
        [UNIQUE_ID_SKILLS.AURA_DE_ESPADA]: {
            type: 'aura',
            cd: { onActivate: { progression: { type: 'constant', value: 20 } } },
            duration: {
                type: 'turns',
                turns: {
                    progression: {
                        type: 'per_level', base: 10,
                        perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 15,
                    },
                },
            },
            mana: {
                type: 'instant',
                amount: {
                    progression: {
                        type: 'per_level', base: 10,
                        perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 100,
                    },
                },
            },
            tags: [],
            statsModifiers: [{
                operation: 'increased',
                target: 'bonus.daño.media',
                value: {
                    progression: {
                        type: 'per_level',
                        base: 10,
                        perLevel: {
                            N: 1,
                            M: 1.5,
                            G: 2
                        },
                        perfectBonus: 10
                    },
                    contributions: [{
                        coefficient: 0.4,
                        operation: 'increased',
                        source: { attribute: 'STR', type: 'attribute' }
                    }]
                }
            }],
        },
        [UNIQUE_ID_SKILLS.BERSEK]: {
            type: 'aura',
            cd: { onActivate: { progression: { type: 'constant', value: 20 } } },
            duration: {
                type: 'turns',
                turns: {
                    progression: {
                        type: 'per_level', base: 10,
                        perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 15,
                    },
                },
            },
            mana: {
                type: 'instant',
                amount: {
                    progression: {
                        type: 'per_level', base: 10,
                        perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 100,
                    },
                },
            },
            tags: [],
            statsModifiers: [
                {
                    operation: 'flat',
                    target: 'general.va',
                    value: {
                        progression: {
                            type: 'per_level',
                            base: 1,
                            perLevel: {
                                N: 0.5,
                                M: 1,
                                G: 1.5
                            },
                            perfectBonus: 5
                        },
                        contributions: []
                    }
                },
                {
                    operation: 'flat',
                    target: 'general.vm',
                    value: {
                        progression: {
                            type: 'per_level',
                            base: 1,
                            perLevel: {
                                N: 0.5,
                                M: 1,
                                G: 1.5
                            },
                            perfectBonus: 5
                        },
                        contributions: []
                    }
                }
            ]
        },
    },
    Mental: {
        [UNIQUE_ID_SKILLS.PULSO_ESPIRITUAL]: {
            type: 'damage',
            components: {
                damage: {
                    type: 'damage',
                    range: {
                        min: {
                            progression: {
                                type: 'per_level', base: 10,
                                perLevel: { N: 1, M: 1, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 1.5,
                                source: { type: 'stat', path: 'general.ad.min' },
                            }],
                        },
                        max: {
                            progression: {
                                type: 'per_level', base: 20,
                                perLevel: { N: 1, M: 20, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 3,
                                source: { type: 'stat', path: 'general.ad.max' },
                            }],
                        },
                    },
                },
                damageType: 'ad',
                tags: [],
            },
            mechanicsEffects: {
                penetracion_habilidad: {
                    progression: {
                        type: 'thresholds',
                        base: 5,
                        thresholds: [
                            {
                                add: 3,
                                at: { rank: 'M', level: 1 }
                            },
                            {
                                add: 3,
                                at: { rank: 'G', level: 1 }
                            },
                            {
                                add: 3,
                                at: { rank: 'P' }
                            }
                        ]
                    }
                }
            },
            cd: { onActivate: { progression: { type: 'constant', value: 20 } } },
            mana: {
                type: 'instant',
                amount: {
                    progression: {
                        type: 'per_level', base: 5,
                        perLevel: { N: 2, M: 4, G: 5 }, perfectBonus: 200,
                    },
                },
            },
        },
        [UNIQUE_ID_SKILLS.GOLPE]: {
            type: 'damage',
            components: {
                damage: {
                    type: 'damage',
                    range: {
                        min: {
                            progression: {
                                type: 'per_level', base: 10,
                                perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 1.5,
                                source: { type: 'stat', path: 'general.ad.min' },
                            }],
                        },
                        max: {
                            progression: {
                                type: 'per_level', base: 20,
                                perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 3,
                                source: { type: 'stat', path: 'general.ad.max' },
                            }],
                        },
                    },
                },
                damageType: 'ad',
                tags: [],
            },
            statusEffects: [{
                effectId: 'retardo',
                chance: {
                    progression: {
                        type: 'per_level', base: 22, perLevel: { N: 1, M: 1, G: 1 }, perfectBonus: 10
                    },
                }
            }],
            cd: { onActivate: { progression: { type: 'constant', value: 20 } } },
            mana: {
                type: 'instant',
                amount: {
                    progression: {
                        type: 'per_level', base: 5,
                        perLevel: { N: 2, M: 4, G: 5 }, perfectBonus: 200,
                    },
                },
            },
        },
        [UNIQUE_ID_SKILLS.TOCON]: {
            type: 'damage',
            components: {
                damage: {
                    type: 'damage',
                    range: {
                        min: {
                            progression: {
                                type: 'per_level', base: 10,
                                perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 1.5,
                                source: { type: 'stat', path: 'general.ad.min' },
                            }],
                        },
                        max: {
                            progression: {
                                type: 'per_level', base: 20,
                                perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 3,
                                source: { type: 'stat', path: 'general.ad.max' },
                            }],
                        },
                    },
                },
                damageType: 'ad',
                tags: [],
            },
            statusEffects: [{
                effectId: 'desmayo',
                chance: {
                    progression: {
                        type: 'per_level', base: 34, perLevel: { N: 1, M: 1, G: 1 }, perfectBonus: 10
                    },
                }
            }],
            cd: { onActivate: { progression: { type: 'constant', value: 20 } } },
            mana: {
                type: 'instant',
                amount: {
                    progression: {
                        type: 'per_level', base: 5,
                        perLevel: { N: 2, M: 4, G: 5 }, perfectBonus: 200,
                    },
                },
            },
        },
        [UNIQUE_ID_SKILLS.GOLPE_DE_ESPADA]: {
            type: 'damage',
            components: {
                damage: {
                    type: 'damage',
                    range: {
                        min: {
                            progression: {
                                type: 'per_level', base: 10,
                                perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 3,
                                source: { type: 'stat', path: 'general.ap.min' },
                            }],
                        },
                        max: {
                            progression: {
                                type: 'per_level', base: 20,
                                perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 500,
                            },
                            contributions: [{
                                operation: 'flat', coefficient: 4,
                                source: { type: 'stat', path: 'general.ap.max' },
                            }],
                        },
                    },
                },
                damageType: 'ap',
                tags: [],
            },
            statusEffects: [{
                effectId: 'desmayo',
                chance: {
                    progression: {
                        type: 'constant', value: 100
                    },
                }
            }],
            cd: { onActivate: { progression: { type: 'constant', value: 20 } } },
            mana: {
                type: 'instant',
                amount: {
                    progression: {
                        type: 'per_level', base: 5,
                        perLevel: { N: 2, M: 4, G: 5 }, perfectBonus: 200,
                    },
                },
            },
        },
        [UNIQUE_ID_SKILLS.CUERPO_FUERTE]: {
            type: 'aura',
            cd: { onActivate: { progression: { type: 'constant', value: 20 } } },
            duration: {
                type: 'turns',
                turns: {
                    progression: {
                        type: 'per_level', base: 10,
                        perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 15,
                    },
                },
            },
            mana: {
                type: 'instant',
                amount: {
                    progression: {
                        type: 'per_level', base: 10,
                        perLevel: { N: 1, M: 2, G: 3 }, perfectBonus: 100,
                    },
                },
            },
            tags: [],
            statsModifiers: [
                {
                    target: 'general.regen_hp',
                    operation: 'increased',
                    value: {
                        progression: {
                            type: 'per_level',
                            base: 10,
                            perLevel: {
                                N: 1,
                                M: 3,
                                G: 4
                            },
                            perfectBonus: 15
                        },

                    }
                },
                {
                    target: 'bonus.defensa.def_electrico',
                    operation: 'flat',
                    value: {
                        progression: {
                            type: 'per_level',
                            base: 1,
                            perLevel: {
                                N: 0.5,
                                M: 1,
                                G: 1
                            },
                            perfectBonus: 5
                        }
                    }
                },
                {
                    target: 'bonus.defensa.def_incendio',
                    operation: 'flat',
                    value: {
                        progression: {
                            type: 'per_level',
                            base: 1,
                            perLevel: {
                                N: 0.5,
                                M: 1,
                                G: 1
                            },
                            perfectBonus: 5
                        }
                    }
                },
                {
                    target: 'bonus.defensa.def_sangrado',
                    operation: 'flat',
                    value: {
                        progression: {
                            type: 'per_level',
                            base: 1,
                            perLevel: {
                                N: 0.5,
                                M: 1,
                                G: 1
                            },
                            perfectBonus: 5
                        }
                    }
                },
                {
                    target: 'bonus.defensa.def_veneno',
                    operation: 'flat',
                    value: {
                        progression: {
                            type: 'per_level',
                            base: 1,
                            perLevel: {
                                N: 0.5,
                                M: 1,
                                G: 1
                            },
                            perfectBonus: 5
                        }
                    }
                }
            ],
        },
    },
}