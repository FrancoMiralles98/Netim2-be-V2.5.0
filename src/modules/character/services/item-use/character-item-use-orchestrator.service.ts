import { MissionRewardDeliveryService } from '../../../misiones/services/mission-reward-delivery.service';
import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { isDeepStrictEqual } from 'node:util';
import type { CharacterPersistence, QuickHealRequest, QuickHealResponse, UsePotionRequest, UsePotionResponse, UseReservePotionRequest, UseReservePotionResponse } from 'netim2-shared';
import { CharacterMapper } from '../../mapper/character-mapper';
import { CharacterRepository } from '../../repository/character-repository';
import { CharacterPotionService } from './character-potion.service';
import { ItemService } from '../../../item/item.service';
import { CharacterBuffService } from './character-buff.service';
import type { ApplyBuffRequest, ApplyBuffResponse, RefreshBuffsResponse } from 'netim2-shared';
import { CharacterChestService } from './character-chest.service';
import type { OpenChestRequest, OpenChestResponse } from 'netim2-shared';
import type { OpenChestBulkRequest, OpenChestBulkResponse } from 'netim2-shared';
import { MissionProgressService } from '../../../misiones/services/mission-progress.service';
import { getExperienceMissionEvents } from '../../../misiones/services/utils/experience-mission-events';
import type { MissionEvent } from '../../../misiones/types/mission-event.types';

type ItemUseChanges = Partial<CharacterPersistence> & {
    'stats.general.hp.actual'?: number;
    'stats.general.mana.actual'?: number;
};

@Injectable()
export class CharacterItemUseOrchestratorService {
    constructor(
        private readonly characterRepository: CharacterRepository,
        private readonly characterMapper: CharacterMapper,
        private readonly characterPotionService: CharacterPotionService,
        @InjectConnection() private readonly connection: Connection,
        private readonly itemService: ItemService,
        private readonly characterBuffService: CharacterBuffService,
        private readonly characterChestService: CharacterChestService,
        private readonly missions: MissionProgressService,
        private readonly deliveries: MissionRewardDeliveryService,
    ) { }

    usePotion(characterId: string, accountId: string, request: UsePotionRequest): Promise<UsePotionResponse> {
        return this.execute(characterId, accountId, character => this.characterPotionService.usePotion(character, request), false, request.itemId);
    }

    useReservePotion(characterId: string, accountId: string, request: UseReservePotionRequest): Promise<UseReservePotionResponse> {
        return this.execute(characterId, accountId, character => this.characterPotionService.useReservePotion(character, request), false, request.itemId);
    }

    quickHeal(characterId: string, accountId: string, request: QuickHealRequest): Promise<QuickHealResponse> {
        return this.execute(characterId, accountId, character => this.characterPotionService.quickHeal(character, request.resources), false, true);
    }

    applyBuff(characterId: string, accountId: string, request: ApplyBuffRequest): Promise<ApplyBuffResponse> {
        return this.execute(characterId, accountId, character => this.characterBuffService.applyBuff(character, request), true);
    }

    refreshBuffs(characterId: string, accountId: string): Promise<RefreshBuffsResponse> {
        return this.execute(characterId, accountId, character => this.characterBuffService.refreshBuffs(character), true);
    }

    openChest(characterId: string, accountId: string, request: OpenChestRequest): Promise<OpenChestResponse> {
        try {
            return this.executeChest(characterId, accountId, request.itemId, 1,
                character => this.characterChestService.openChest(character, request));

        } catch (error) {
            console.log('error piedra', error);

            throw new Error('Error')
        }
    }

    openChestBulk(characterId: string, accountId: string, request: OpenChestBulkRequest): Promise<OpenChestBulkResponse> {
        return this.executeChest(characterId, accountId, request.itemId, request.quantity,
            character => this.characterChestService.openChestBulk(character, request));
    }

    /** Inventario, yang y progreso del lote se confirman juntos. */
    private async executeChest<T extends OpenChestResponse>(characterId: string, accountId: string, chestId: string, quantity: number,
        action: (character: CharacterPersistence) => { character: CharacterPersistence; response: T }): Promise<T> {
        const session = await this.connection.startSession();
        try {
            return await session.withTransaction(async () => {
                const document = await this.characterRepository.getCharacterById(characterId, session);
                if (document.user_owner !== accountId) throw new ForbiddenException('El personaje no pertenece a la cuenta');
                const source = this.characterMapper.fromDb(document);
                const result = action(source);
                const changes: Partial<CharacterPersistence> = { inventario: result.character.inventario, yang: result.character.yang };
                if (result.response.progress) {
                    Object.assign(changes, result.response.progress, {
                        stats: result.character.stats,
                        atributos: result.character.atributos, buffos: result.character.buffos
                    });
                }
                const events = getExperienceMissionEvents(source, result.character);
                const chest = source.inventario.find(item => item.id === chestId);
                if (chest) events.push({ type: 'action', action: { event: 'chest_opened', itemId: chest.idItem }, quantity });
                for (const reward of result.response.rewards) {
                    if (reward.type === 'item') events.push({ type: 'collect', itemId: reward.idItem, quantity: reward.quantity });
                }
                const missionOption = this.missions.register(result.character, events);
                if (missionOption) changes.mission_option = missionOption;
                const delivery = this.deliveries.settle({ ...result.character,
                    ...(missionOption ? { mission_option: missionOption } : {}),
                });
                Object.assign(changes, delivery.persistence);
                if (changes.stats) {
                    delete changes['stats.general.hp.actual'];
                    delete changes['stats.general.mana.actual'];
                }
                await this.characterRepository.updateCharacterById(characterId, changes, session);
                return this.deliveries.respond(result.response, delivery.updates);
            });
        } finally {
            await session.endSession();
        }
    }

    /** Una sola lectura por intento; valida, calcula y persiste bajo la misma transacción. */
    private async execute<T>(characterId: string, accountId: string,
        action: (character: CharacterPersistence) => { character: CharacterPersistence; response: T },
        persistFullStats = false, healing: boolean | string = false): Promise<T> {
        const session = await this.connection.startSession();
        try {
            return await session.withTransaction(async () => {
                const document = await this.characterRepository.getCharacterById(characterId, session);
                if (document.user_owner !== accountId) {
                    throw new ForbiddenException('El personaje no pertenece a la cuenta');
                }
                const source = this.characterMapper.fromDb(document);
                const prepared = structuredClone(source);
                // La hidratación recupera el contrato del catálogo y conserva el saldo guardado.
                prepared.inventario = prepared.inventario.map(item =>
                    item.type === 'utility' && item.type_utility === 'poción' &&
                        item.potionType === 'reserve' && item.resource === undefined
                        ? this.itemService.getUpdatedInventoryItem(item)
                        : item);
                const result = action(prepared);
                const changes: ItemUseChanges = {};
                if (!isDeepStrictEqual(source.inventario, result.character.inventario)) {
                    changes.inventario = result.character.inventario;
                }
                if (persistFullStats) {
                    if (!isDeepStrictEqual(source.stats, result.character.stats)) changes.stats = result.character.stats;
                    if (!isDeepStrictEqual(source.atributos, result.character.atributos)) changes.atributos = result.character.atributos;
                    if (!isDeepStrictEqual(source.buffos, result.character.buffos)) changes.buffos = result.character.buffos;
                } else {
                    for (const resource of ['hp', 'mana'] as const) {
                        if (source.stats.general[resource].actual !== result.character.stats.general[resource].actual) {
                            changes[`stats.general.${resource}.actual`] = result.character.stats.general[resource].actual;
                        }
                    }
                }
                const events = healing ? this.healingEvents(prepared, result.character, healing) : [];
                const missionOption = this.missions.register(result.character, events);
                if (missionOption) changes.mission_option = missionOption;
                const delivery = this.deliveries.settle({ ...result.character,
                    ...(missionOption ? { mission_option: missionOption } : {}),
                });
                Object.assign(changes, delivery.persistence);
                if (changes.stats) {
                    delete changes['stats.general.hp.actual'];
                    delete changes['stats.general.mana.actual'];
                }
                if (Object.keys(changes).length > 0) {
                    await this.characterRepository.updateCharacterById(characterId, changes, session);
                }
                return this.deliveries.respond(result.response, delivery.updates);
            });
        } finally {
            await session.endSession();
        }
    }

    /** Registra curaciones reales de vida por tipo de poción usado, incluidas reservas y curación rápida. */
    private healingEvents(source: CharacterPersistence, updated: CharacterPersistence, healing: boolean | string): MissionEvent[] {
        if (updated.stats.general.hp.actual <= source.stats.general.hp.actual) return [];
        const after = new Map(updated.inventario.map(item => [item.id, item]));
        const used = source.inventario.filter(item => {
            if (typeof healing === 'string' && item.id !== healing) return false;
            if (item.type !== 'utility' || item.type_utility !== 'poción') return false;
            const next = after.get(item.id);
            if (item.potionType === 'normal') {
                return item.effect.some(effect => effect.resource === 'hp' && effect.amount > 0) &&
                    (!next || next.type === 'utility' && next.cantidad < item.cantidad);
            }
            return item.resource.includes('hp') && (!next || next.type === 'utility' &&
                next.type_utility === 'poción' && next.potionType === 'reserve' && next.reserve.actual < item.reserve.actual);
        });
        return [...new Set(used.map(item => item.idItem))].map(idItem => ({
            type: 'action', action: { event: 'character_healed', idItem },
        }));
    }
}
