import { Injectable } from '@nestjs/common';
import { isDeepStrictEqual } from 'node:util';
import type { CharacterPersistence, MissionDefinition, MissionProgress, MissionReward, MissionStep } from 'netim2-shared';
import { CharacterMapper } from '../../character/mapper/character-mapper';
import { UpdateStatsService } from '../../character/services/stats/update-stats.service';
import { MISSIONS_BY_ID } from '../const';
import type { MissionEvent } from '../types/mission-event.types';
import type { MissionActionResponse, MissionCharacterChanges, MissionRewardUpdates } from 'netim2-shared';
import { MissionProgressService } from './mission-progress.service';
import { MissionRewardService } from './mission-reward.service';
import { getExperienceMissionEvents } from './utils/experience-mission-events';

/** Campos económicos y derivados que deben guardarse junto con el registro de entrega. */
export const MISSION_REWARD_CHARACTER_FIELDS = ['inventario', 'yang', 'lv', 'exp', 'exp_next_lv',
    'puntos_atributos', 'puntos_habilidad', 'atribute_per_lv', 'stats', 'atributos', 'buffos'] as const;

@Injectable()
export class MissionRewardDeliveryService {
    constructor(private readonly rewards: MissionRewardService, private readonly progress: MissionProgressService,
        private readonly mapper: CharacterMapper, private readonly stats: UpdateStatsService) {}

    /**
     * Liquida aceptaciones y pasos pendientes sobre una copia. No persiste.
     * Las marcas y las recompensas se guardan juntas por el orquestador dentro de su transacción.
     * Reevalúa eventos de las recompensas para permitir avances encadenados sin contar dos veces el hecho original.
     */
    settle(source: CharacterPersistence, now = new Date()) {
        let character = structuredClone(source);
        character.mission_option = this.progress.register(character, [], now) ?? character.mission_option;
        let delivered = false;
        while (true) {
            const rewards: MissionReward[] = [];
            let marked = false;
            for (const attempt of character.mission_option.missionsInProgress) {
                const definition = MISSIONS_BY_ID.get(attempt.missionId);
                if (!definition || character.mission_option.idMissionsDone.includes(attempt.missionId) ||
                    attempt.rewardDelivery?.finalRewardsClaimed ||
                    (attempt.expiresAt && now >= attempt.expiresAt &&
                        (!attempt.completedAt || attempt.completedAt >= attempt.expiresAt))) continue;
                const state = attempt.rewardDelivery ?? {};
                if (!state.acceptRewardsGranted) {
                    // No cambia intentos antiguos si la misión no tiene recompensas iniciales nuevas.
                    const initial = [...definition.acceptRewards ?? [],
                        ...this.rewards.raceEquipmentRewards(definition, character.raza, 'accept')];
                    if (initial.length) {
                        rewards.push(...initial);
                        state.acceptRewardsGranted = true;
                        marked = true;
                    }
                }
                const rewarded = new Set(state.rewardedStepIds ?? []);
                for (const step of definition.steps) {
                    if (!step.rewards?.length || rewarded.has(step.id) || !this.completedStep(definition, step, attempt, character)) continue;
                    rewards.push(...step.rewards);
                    rewarded.add(step.id);
                    state.rewardedStepIds = [...rewarded];
                    marked = true;
                }
                if (marked && Object.keys(state).length) attempt.rewardDelivery = state;
            }
            if (!marked) break;
            delivered = true;
            const before = character;
            character = this.grant(character, rewards);
            const events = this.rewardEvents(before, character, rewards);
            character.mission_option = this.progress.register(character, events, now) ?? character.mission_option;
        }
        const changes = this.changes(source, character);
        const persistence = { ...changes, ...(!isDeepStrictEqual(source.mission_option, character.mission_option)
            ? { mission_option: character.mission_option } : {}) };
        const updates: MissionRewardUpdates | undefined = delivered ? {
            changes, idMissionsDone: character.mission_option.idMissionsDone,
            missionsInProgress: character.mission_option.missionsInProgress.map(attempt => ({ ...attempt,
                startedAt: attempt.startedAt.toISOString(), expiresAt: attempt.expiresAt?.toISOString(),
                completedAt: attempt.completedAt?.toISOString(),
            })),
        } : undefined;
        return { character, changes, persistence, updates };
    }

    /** Concede un lote completo con los mismos límites, mejoras, weight, rarity y precio que los cofres. */
    grant(source: CharacterPersistence, rewards: readonly MissionReward[]): CharacterPersistence {
        const entity = this.mapper.toDomain(structuredClone(source));
        this.rewards.grant(entity, rewards, source.yang);
        const character = this.mapper.toPersistence(entity);
        if (character.lv !== source.lv) {
            const equipment = { 1: character.equipo_1, 2: character.equipo_2, 3: character.equipo_3 }[character.equipo_selected];
            const result = this.stats.updateStats(character.stats, character.raza, equipment, character.atributos,
                character.buffos, character.lv, character.especialidad, character.reino);
            character.stats = result.stats;
            character.atributos = result.attributes;
        }
        return character;
    }

    rewardEvents(before: CharacterPersistence, after: CharacterPersistence, rewards: readonly MissionReward[]): MissionEvent[] {
        const events = getExperienceMissionEvents(before, after);
        for (const reward of rewards) if (reward.type === 'item') events.push({ type: 'collect', itemId: reward.itemId,
            quantity: reward.rewardOptions?.type === 'generic_utility' ? reward.rewardOptions.cantidad ?? 1 : 1 });
        return events;
    }

    changes(before: CharacterPersistence, after: CharacterPersistence): MissionCharacterChanges {
        return Object.fromEntries(MISSION_REWARD_CHARACTER_FIELDS.filter(field => !isDeepStrictEqual(before[field], after[field]))
            .map(field => [field, after[field]]));
    }

    respond<T>(response: T, updates?: MissionRewardUpdates): T & MissionActionResponse<T> {
        return (updates ? Array.isArray(response) ? response.map(entry => ({ ...entry, missionUpdates: updates }))
            : { ...response, missionUpdates: updates } : response) as T & MissionActionResponse<T>;
    }

    private completedStep(definition: MissionDefinition, step: MissionStep, attempt: MissionProgress, character: CharacterPersistence): boolean {
        if (attempt.completedAt) return true;
        if (definition.sequentialSteps) {
            const active = definition.steps.findIndex(entry => entry.id === attempt.activeStepId);
            const index = definition.steps.indexOf(step);
            if (index < active) return true;
            if (index !== active) return false;
        }
        return step.objectives.every(objective => this.progress.objectiveCount(objective, attempt, character.inventario) >= objective.quantity);
    }
}
