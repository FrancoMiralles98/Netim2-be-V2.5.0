import { BadRequestException } from '@nestjs/common';
import type { CharacterRace, CharacterSpeciality, IdItemList } from 'netim2-shared';
import { IdItem, UNIQUE_ID_SKILLS } from 'netim2-shared';
import { Test, TestingModule } from '@nestjs/testing';
import { ItemModule } from '../item/item.module';
import { ItemService } from '../item/item.service';
import { FORGE_ATTEMPT_MODIFIERS_CONFIG } from '../npc/herrero/config/forge-attempt-modifiers.config';
import { STONE_CLEANING_REQUIRED_ITEM_ID } from '../npc/orfebre/config/stone-cleaning.config';
import { STONE_EXTRACTION_REQUIRED_ITEM_ID } from '../npc/orfebre/config/stone-extraction.config';
import { STONE_SLOTS_REROLL_REQUIRED_ITEM_ID } from '../npc/orfebre/config/stone-slots-reroll.config';
import { CharacterService } from '../character/character.service';
import { CharacterMapper } from '../character/mapper/character-mapper';
import { CHARACTER_SPECIALITYS, MIN_LV_TO_SELECT_SPECIALITY } from '../character/const/character-specialitys.const';
import { ATTRIBUTE_RACE_CAPS } from '../character/const/statsProgress/attribute-race-caps.const';
import { ATTRIBUTE_SPECIALITY_CAPS } from '../character/const/statsProgress/attribute-speciality-caps.const';
import { EQUIPMENT_SLOTS_CONFIG } from '../character/config/equip-slot.config';
import { ALL_SKILLS } from '../skill/const/skills';
import { ATTRIBUTE_EFFECTS_CONFIG } from './const/attributes-config';
import { GameDatasService } from './game-datas.service';
import { ENCHANT_CONFIG, ENCHANT_EQUIPMENT_TYPES, MAX_LOCKED_EXPLICIT_BONUSES } from '../npc/encantador/config/enchant.config';
import { BonusService } from '../bonus/bonus.service';
import { MissionAvailabilityService } from '../misiones/services/mission-availability.service';
import { CharacterRepository } from '../character/repository/character-repository';
import { ITEM_WEIGHT_RARITY_CONFIG } from '../bonus/config/item-weight-rarity.config';
import { EQUIPMENT_TIER_BONUS_PROBABILITIES } from '../bonus/config/tier-bonus-probabilites.config';
import { MIN_MULTIPLIER, SCALING_PER_ITEM_LV } from '../bonus/config/item-lv-bonus-scaling.config';

describe('GameDatasService game config', () => {
    let service: GameDatasService;
    let items: ItemService;
    let module: TestingModule;

    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemModule] }).compile();
        items = module.get(ItemService);
        service = new GameDatasService({} as CharacterService, new CharacterMapper(), items, module.get(BonusService),
            new MissionAvailabilityService(), {} as CharacterRepository);
    });
    afterAll(async () => { await module.close(); });

    it('incluye el límite de bloqueo y los pesos mínimos de rareza para todos los tipos de equipo', () => {
        const result = service.getGameConfig('guerrero');
        expect(result.encantador.max_locked_explicit_bonuses).toBe(MAX_LOCKED_EXPLICIT_BONUSES);
        expect(Object.keys(result.encantador.max_rarity_by_equip_type).sort()).toEqual([...ENCHANT_EQUIPMENT_TYPES].sort());
        const bonuses = module.get(BonusService);
        for (const type of ENCHANT_EQUIPMENT_TYPES) {
            expect(result.encantador.max_rarity_by_equip_type[type]).toEqual(bonuses.getMinimumRarityWeights(type));
        }
        result.encantador.max_rarity_by_equip_type.arma.Ancestral = -1;
        expect(service.getGameConfig('guerrero').encantador.max_rarity_by_equip_type.arma.Ancestral).toBeGreaterThan(0);
    });

    it('incluye los consumibles completos de limpieza, extracción y reroll de slots con sus eventos', () => {
        const result = service.getGameConfig('guerrero');
        const cleaning = items.getItems({ items: [{ idItem: STONE_CLEANING_REQUIRED_ITEM_ID }] })[0];
        const extraction = items.getItems({ items: [{ idItem: STONE_EXTRACTION_REQUIRED_ITEM_ID }] })[0];
        const reroll = items.getItems({ items: [{ idItem: STONE_SLOTS_REROLL_REQUIRED_ITEM_ID }] })[0];
        expect(result.orfebre.actions).toEqual([
            { event: 'broken_stones_cleaned', item: cleaning },
            { event: 'stone_extracted', item: extraction },
            { event: 'stone_slots_rerolled', item: reroll },
        ]);
        result.orfebre.actions[0].item.name = 'Modificado';
        expect(service.getGameConfig('guerrero').orfebre.actions[0].item).toEqual(cleaning);
        expect(reroll.idItem).toBe(10029);
        result.orfebre.actions[2].item.name = 'Modificado';
        expect(service.getGameConfig('guerrero').orfebre.actions[2].item).toEqual(reroll);
    });

    it('devuelve cada consumible de herrería completo con la configuración usada por el servidor', () => {
        const result = service.getGameConfig('guerrero');
        expect(result.herrero.modifiers).toHaveLength(Object.keys(FORGE_ATTEMPT_MODIFIERS_CONFIG).length);
        for (const idItem of [IdItem.MANUAL_DEL_HERRERO, IdItem.PERGAMINO_BENDICION]) {
            const modifier = result.herrero.modifiers.find(entry => entry.item.idItem === idItem);
            expect(modifier).toEqual({ item: items.getCoreItemInfoByIdItem(idItem), config: FORGE_ATTEMPT_MODIFIERS_CONFIG[idItem] });
        }
        result.herrero.modifiers[0].item.name = 'Modificado';
        result.herrero.modifiers[0].config.quantity = 999;
        expect(service.getGameConfig('guerrero').herrero.modifiers[0].config.quantity).toBe(1);
        expect(service.getGameConfig('guerrero').herrero.modifiers[0].item.name).not.toBe('Modificado');
    });

    it('publica las reglas y materiales completos del encantador con la estructura de 0.5.15', () => {
        const result = service.getGameConfig('guerrero');
        const resolve = (idItem: IdItemList) => items.getItems({ items: [{ idItem }] })[0];
        const expected = {
            lowLevelMax: ENCHANT_CONFIG.lowLevelMax,
            regularBonusLimit: ENCHANT_CONFIG.regularBonusLimit,
            additionSuccessChance: ENCHANT_CONFIG.additionSuccessChance,
            add: { low: resolve(IdItem.FUERZA_VERDE), high: resolve(IdItem.OBJETO_DE_COACCION) },
            change: { low: resolve(IdItem.MAGIA_VERDE), high: resolve(IdItem.OBJETO_ENCANTADO) },
            fifth: resolve(IdItem.BOLA_BENDICION),
            add6_7: resolve(IdItem.OBJETO_DE_ASCENDENCIA),
            change6_7: resolve(IdItem.OBJETO_MISTICO),
            changeRandomImplicit: { low: resolve(IdItem.ESENCIA_ARCANA), high: resolve(IdItem.ESENCIA_ARCANA) },
            rerollItemLv: resolve(IdItem.PINZAS_DEL_TIEMPO),
            lockBonus: resolve(IdItem.PERGAMINO_DE_UNION_V1),
            unlockBonus: resolve(IdItem.PERGAMINO_DE_SEPARACION_V1),
        };
        expect(result.encantador.actions).toEqual(expected);
        expect(result.encantador).not.toHaveProperty('additionSuccessChance');
        result.encantador.actions.add.low.name = 'Modificado';
        result.encantador.actions.change.high.name = 'Modificado';
        result.encantador.actions.fifth.name = 'Modificado';
        result.encantador.actions.changeRandomImplicit.low.name = 'Modificado';
        result.encantador.actions.changeRandomImplicit.high.name = 'Modificado';
        result.encantador.actions.rerollItemLv.name = 'Modificado';
        result.encantador.actions.lockBonus.name = 'Modificado';
        result.encantador.actions.unlockBonus.name = 'Modificado';
        result.encantador.actions.additionSuccessChance = -1;
        result.encantador.actions.lowLevelMax = -1;
        expect(service.getGameConfig('guerrero').encantador.actions).toEqual(expected);
    });

    it('publica rarezas, probabilidades base del encantador y escalado según el contrato 0.5.7', () => {
        const result = service.getGameConfig('guerrero');
        expect(result.bonus.itemWeightRarity).toEqual(ITEM_WEIGHT_RARITY_CONFIG);
        expect(result.encantador.equipment_tier_bonus_probabilities).toEqual({
            normal: EQUIPMENT_TIER_BONUS_PROBABILITIES.normal.normal,
            special: EQUIPMENT_TIER_BONUS_PROBABILITIES.special.normal,
        });
        expect(result.encantador.item_level_config).toEqual({
            scaling_per_item_lv: SCALING_PER_ITEM_LV,
            min_multiplier: MIN_MULTIPLIER,
        });
        result.bonus.itemWeightRarity.Ancestral.minPercentage = -1;
        result.encantador.equipment_tier_bonus_probabilities.normal[1] = -1;
        result.encantador.equipment_tier_bonus_probabilities.special[4] = -1;
        result.encantador.item_level_config.min_multiplier = -1;
        const fresh = service.getGameConfig('guerrero');
        expect(fresh.bonus.itemWeightRarity.Ancestral.minPercentage).toBe(90);
        expect(fresh.encantador.equipment_tier_bonus_probabilities.normal[1]).toBe(55);
        expect(fresh.encantador.equipment_tier_bonus_probabilities.special[4]).toBe(30);
        expect(fresh.encantador.item_level_config.min_multiplier).toBe(0.5);
    });

    it.each(['guerrero', 'chaman', 'ninja', 'sura'] as const)('returns the %s race caps and all enabled specialities and skill IDs', race => {
        const result = service.getGameConfig(race);
        const specialities = CHARACTER_SPECIALITYS[race];
        expect(result.character.race).toEqual(ATTRIBUTE_RACE_CAPS[race]);
        expect(result.character.speciality).toEqual(specialities.map(specialidad => ({ specialidad, caps: ATTRIBUTE_SPECIALITY_CAPS[specialidad] })));
        expect(result.character.idSkillsSpeciality).toEqual(specialities.map(specialidad => ({ specialidad, idSkills: ALL_SKILLS[specialidad].map(skill => skill.id) })));
        expect(result.attributes.effects).toEqual(ATTRIBUTE_EFFECTS_CONFIG);
        expect(result.equipment.slots).toEqual(EQUIPMENT_SLOTS_CONFIG.slots);
        expect(result.combat).toHaveProperty('bonusEffects');
        expect(result.buff.max_active_buff).toBeGreaterThan(0);
    });

    it('returns both specialities even when the character already has one selected', () => {
        const result = service.getGameConfig('guerrero', 'Corporal');
        expect(result.character.speciality.map(entry => entry.specialidad)).toEqual(['Corporal', 'Mental']);
        expect(result.character.idSkillsSpeciality.find(entry => entry.specialidad === 'Corporal')!.idSkills).toEqual([
            UNIQUE_ID_SKILLS.CORTE_DE_TRES_MANERAS, UNIQUE_ID_SKILLS.ROCIADA, UNIQUE_ID_SKILLS.GIRO_DE_ESPADA,
            UNIQUE_ID_SKILLS.BERSEK, UNIQUE_ID_SKILLS.AURA_DE_ESPADA,
        ]);
    });

    it('returns the same race configuration for every valid selected speciality', () => {
        for (const race of Object.keys(CHARACTER_SPECIALITYS) as CharacterRace[]) {
            const expected = service.getGameConfig(race);
            for (const speciality of CHARACTER_SPECIALITYS[race]) expect(service.getGameConfig(race, speciality)).toEqual(expected);
        }
    });

    it('uses CHARACTER_SPECIALITYS as the enabled-speciality source and supports empty lists', () => {
        const before = CHARACTER_SPECIALITYS.guerrero;
        try {
            CHARACTER_SPECIALITYS.guerrero = ['Mental'];
            expect(service.getGameConfig('guerrero').character.speciality).toEqual([{ specialidad: 'Mental', caps: ATTRIBUTE_SPECIALITY_CAPS.Mental }]);
            expect(service.getGameConfig('guerrero').character.idSkillsSpeciality.map(entry => entry.specialidad)).toEqual(['Mental']);
            expect(() => service.getGameConfig('guerrero', 'Corporal')).toThrow(BadRequestException);
            CHARACTER_SPECIALITYS.guerrero = [];
            expect(service.getGameConfig('guerrero').character).toEqual({
                race: ATTRIBUTE_RACE_CAPS.guerrero, speciality: [], idSkillsSpeciality: [],
                min_speciality_level: MIN_LV_TO_SELECT_SPECIALITY,
            });
        } finally { CHARACTER_SPECIALITYS.guerrero = before; }
    });

    it('returns detached caps, skill IDs and the rest of the configuration', () => {
        const before = structuredClone({ caps: ATTRIBUTE_SPECIALITY_CAPS, race: ATTRIBUTE_RACE_CAPS, skills: ALL_SKILLS });
        const result = service.getGameConfig('guerrero');
        result.character.race.STR = -999;
        result.character.speciality[0].caps.STR = -999;
        result.character.idSkillsSpeciality[0].idSkills.splice(0);
        result.attributes.effects.STR = {};
        result.equipment.slots.splice(0);
        expect({ caps: ATTRIBUTE_SPECIALITY_CAPS, race: ATTRIBUTE_RACE_CAPS, skills: ALL_SKILLS }).toEqual(before);
        const fresh = service.getGameConfig('guerrero');
        expect(fresh.character.race.STR).toBeGreaterThan(0);
        expect(fresh.character.speciality[0].caps.STR).toBeGreaterThan(0);
        expect(fresh.character.idSkillsSpeciality[0].idSkills.length).toBeGreaterThan(0);
        expect(fresh.attributes.effects).toEqual(ATTRIBUTE_EFFECTS_CONFIG);
        expect(fresh.equipment.slots).toEqual(EQUIPMENT_SLOTS_CONFIG.slots);
    });

    it('rejects invalid races, specialities and incompatible pairs', () => {
        for (const race of ['invalid', '__proto__', '', undefined]) expect(() => service.getGameConfig(race as CharacterRace)).toThrow(BadRequestException);
        for (const speciality of ['invalid', 'Luz', 'base', '__proto__', '']) {
            expect(() => service.getGameConfig('guerrero', speciality as CharacterSpeciality)).toThrow(BadRequestException);
        }
    });
});
