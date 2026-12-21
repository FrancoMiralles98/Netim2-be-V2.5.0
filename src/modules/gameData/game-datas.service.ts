import { BadRequestException, ForbiddenException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { RACE_INFO } from './const/race-info.const';
import { GENERAL_ATTRIBUTE_CAP } from '../character/const/statsProgress/general-attribute-cap.const';
import { CharacterService } from '../character/character.service';
import { CharacterMapper } from '../character/mapper/character-mapper';
import { CharacterRace, CharacterSelectionDataType, CharacterSpeciality, IdItemList } from 'netim2-shared';
import { ItemService } from '../item/item.service';
import { FORGE_ATTEMPT_MODIFIERS_CONFIG } from '../npc/herrero/config/forge-attempt-modifiers.config';
import { STONE_CLEANING_REQUIRED_ITEM_ID } from '../npc/orfebre/config/stone-cleaning.config';
import { STONE_EXTRACTION_REQUIRED_ITEM_ID } from '../npc/orfebre/config/stone-extraction.config';
import { STONE_SLOTS_REROLL_REQUIRED_ITEM_ID } from '../npc/orfebre/config/stone-slots-reroll.config';
import { ReinosBuff } from './reinos/reinos-buff.config';
import { MAX_CHARACTERS } from './const/max-characters.const';
import { ATTRIBUTE_EFFECTS_CONFIG } from './const/attributes-config';
import { CAST_SPEED_COOLDOWN_SCALING_CONFIG, DODGE_CHANCE_PER_MOVEMENT_SPEED, SPELL_DODGE_CHANCE_PER_MOVEMENT_SPEED } from './const/bonus.const';
import { BONUS_EFFECTS_CONFIG } from '../fight/config/bonus-effects.config';
import { EQUIPMENT_SLOTS_CONFIG } from '../character/config/equip-slot.config';
import { MAX_ACTIVE_BUFF } from '../character/config/buffs.config';
import { ATTRIBUTE_RACE_CAPS } from '../character/const/statsProgress/attribute-race-caps.const';
import { ATTRIBUTE_SPECIALITY_CAPS } from '../character/const/statsProgress/attribute-speciality-caps.const';
import { CHARACTER_SPECIALITYS, MIN_LV_TO_SELECT_SPECIALITY } from '../character/const/character-specialitys.const';
import { ALL_SKILLS } from '../skill/const/skills';
import { STATUS_EFFECTS_CONFIG } from '../fight/config/status-effects.config';
import { ZONES_CONFIG } from './const/zones-config.const';
import type { GameConfigApiResponse } from './types/game-config-response.type';
import { STONE_INSERTION_SUCCESS_CHANCE } from '../npc/orfebre/config/stone-insertion.config';
import { ENCHANT_CONFIG, ENCHANT_EQUIPMENT_TYPES, MAX_LOCKED_EXPLICIT_BONUSES } from '../npc/encantador/config/enchant.config';
import { BonusService } from '../bonus/bonus.service';
import { ITEM_WEIGHT_RARITY_CONFIG } from '../bonus/config/item-weight-rarity.config';
import { EQUIPMENT_TIER_BONUS_PROBABILITIES } from '../bonus/config/tier-bonus-probabilites.config';
import { MIN_MULTIPLIER, SCALING_PER_ITEM_LV } from '../bonus/config/item-lv-bonus-scaling.config';
import { MissionAvailabilityService } from '../misiones/services/mission-availability.service';
import { CharacterRepository } from '../character/repository/character-repository';
import { CHARACTER_ATTRIBUTE_RESET_CONFIG, CHARACTER_SPECIALITY_RESET_CONFIG } from '../character/config/character-reset.config';

@Injectable()
export class GameDatasService {
    constructor(
        private characterService: CharacterService,
        private characterMapper: CharacterMapper,
        private readonly itemService: ItemService,
        private readonly bonusService: BonusService,
        private readonly missionAvailability: MissionAvailabilityService,
        private readonly characterRepository: CharacterRepository,
    ) { }

    /** Obtiene configuración y misiones del personaje autorizado con los datos actuales de MongoDB. */
    async getGameConfigForCharacter(characterId: string, accountId: string): Promise<GameConfigApiResponse> {
        const document = await this.characterRepository.getCharacterById(characterId);
        if (String(document.user_owner) !== accountId) throw new ForbiddenException('El personaje no pertenece a esta cuenta');
        const character = this.characterMapper.fromDb(document);
        return this.getGameConfig(character.raza, character.especialidad, this.missionAvailability.getAvailableMissions(character));
    }

    getGameConfig(race: CharacterRace, speciality?: CharacterSpeciality,
        missions: GameConfigApiResponse['missions'] = []): GameConfigApiResponse {
        if (!Object.hasOwn(CHARACTER_SPECIALITYS, race)) throw new BadRequestException('La raza no es válida');
        const specialities = CHARACTER_SPECIALITYS[race];
        if (speciality !== undefined && !specialities.includes(speciality)) {
            throw new BadRequestException('La especialidad no corresponde a la raza indicada');
        }
        const specialityCaps = specialities.map(specialidad => {
            const caps = ATTRIBUTE_SPECIALITY_CAPS[specialidad];
            if (!caps) throw new InternalServerErrorException(`No hay caps configurados para ${specialidad}`);
            return { specialidad, caps };
        });
        return structuredClone({
            missions,
            character: {
                race: ATTRIBUTE_RACE_CAPS[race],
                speciality: specialityCaps,
                min_speciality_level: MIN_LV_TO_SELECT_SPECIALITY,
                idSkillsSpeciality: specialities.map(specialidad => ({
                    specialidad,
                    idSkills: [...new Set(ALL_SKILLS[specialidad].map(skill => skill.id))],
                })),
            },
            bonus: {
                itemWeightRarity: ITEM_WEIGHT_RARITY_CONFIG,
            },
            attributes: {
                effects: ATTRIBUTE_EFFECTS_CONFIG,
            },
            combat: {
                dodgePerMovementSpeed: DODGE_CHANCE_PER_MOVEMENT_SPEED,
                spellDodgePerMovementSpeed: SPELL_DODGE_CHANCE_PER_MOVEMENT_SPEED,
                cooldownScaling: CAST_SPEED_COOLDOWN_SCALING_CONFIG,
                bonusEffects: BONUS_EFFECTS_CONFIG,
                statusEffect: structuredClone(STATUS_EFFECTS_CONFIG)
            },
            equipment: {
                slots: [...EQUIPMENT_SLOTS_CONFIG.slots],
            },
            buff: {
                max_active_buff: MAX_ACTIVE_BUFF
            },
            zonas: ZONES_CONFIG,
            capitan: {
                reset_atributos: {
                    STR: CHARACTER_ATTRIBUTE_RESET_CONFIG.STR.idItem,
                    DEX: CHARACTER_ATTRIBUTE_RESET_CONFIG.DEX.idItem,
                    INT: CHARACTER_ATTRIBUTE_RESET_CONFIG.INT.idItem,
                    VIT: CHARACTER_ATTRIBUTE_RESET_CONFIG.VIT.idItem,
                },
                reset_especialidad: CHARACTER_SPECIALITY_RESET_CONFIG.idItem,
            },
            herrero: {
                modifiers: Object.entries(FORGE_ATTEMPT_MODIFIERS_CONFIG).flatMap(([idItem, config]) => config ? [{
                    item: this.itemService.getItems({ items: [{ idItem: Number(idItem) as IdItemList }] })[0],
                    config,
                }] : []),
            },
            orfebre: {
                actions: [
                    { event: 'broken_stones_cleaned', item: this.itemService.getItems({ items: [{ idItem: STONE_CLEANING_REQUIRED_ITEM_ID }] })[0] },
                    { event: 'stone_extracted', item: this.itemService.getItems({ items: [{ idItem: STONE_EXTRACTION_REQUIRED_ITEM_ID }] })[0] },
                    { event: 'stone_slots_rerolled', item: this.itemService.getItems({ items: [{ idItem: STONE_SLOTS_REROLL_REQUIRED_ITEM_ID }] })[0] },
                ],
                successChance: STONE_INSERTION_SUCCESS_CHANCE
            },
            encantador: {
                max_locked_explicit_bonuses: MAX_LOCKED_EXPLICIT_BONUSES,
                // El contrato conserva este nombre; los valores son umbrales mínimos de referencia.
                max_rarity_by_equip_type: Object.fromEntries(ENCHANT_EQUIPMENT_TYPES.map(type =>
                    [type, this.bonusService.getMinimumRarityWeights(type)],
                )) as GameConfigApiResponse['encantador']['max_rarity_by_equip_type'],
                actions: {
                    lowLevelMax: ENCHANT_CONFIG.lowLevelMax,
                    regularBonusLimit: ENCHANT_CONFIG.regularBonusLimit,
                    additionSuccessChance: ENCHANT_CONFIG.additionSuccessChance,
                    add: {
                        low: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.add.low }] })[0],
                        high: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.add.high }] })[0],
                    },
                    change: {
                        low: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.change.low }] })[0],
                        high: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.change.high }] })[0],
                    },
                    fifth: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.fifth }] })[0],
                    add6_7: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.add6_7 }] })[0],
                    change6_7: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.change6_7 }] })[0],
                    changeRandomImplicit: {
                        low: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.changeRandomImplicit.low }] })[0],
                        high: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.changeRandomImplicit.high }] })[0],
                    },
                    rerollItemLv: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.rerollItemLv }] })[0],
                    lockBonus: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.lockBonus }] })[0],
                    unlockBonus: this.itemService.getItems({ items: [{ idItem: ENCHANT_CONFIG.unlockBonus }] })[0],
                },
                equipment_tier_bonus_probabilities: {
                    normal: EQUIPMENT_TIER_BONUS_PROBABILITIES.normal.normal,
                    special: EQUIPMENT_TIER_BONUS_PROBABILITIES.special.normal,
                },
                item_level_config: {
                    scaling_per_item_lv: SCALING_PER_ITEM_LV,
                    min_multiplier: MIN_MULTIPLIER,
                },
            },
        });
    }

    async getCharacterSelectionData(userId: string): Promise<CharacterSelectionDataType> {
        const characters = await this.characterService.getCharactersByUserId(userId)
        const summaryCharacters = characters.map(c => this.characterMapper.toSummary(c))

        return {
            maxCharacters: MAX_CHARACTERS,
            reinoBuff: ReinosBuff,
            characters: summaryCharacters,
            races: structuredClone(RACE_INFO),
            attributeLimit: GENERAL_ATTRIBUTE_CAP
        }
    }
}

