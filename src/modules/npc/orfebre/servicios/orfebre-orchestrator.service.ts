import type { CleanStonesRequest, CleanStonesResponse, ExtractStoneRequest, ExtractStoneResponse, CharacterPersistence, InsertStoneRequest, InsertStoneResponse, RerollStoneSlotsRequest, RerollStoneSlotsResponse } from 'netim2-shared';
import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { CharacterMapper } from '../../../character/mapper/character-mapper';
import { CharacterRepository } from '../../../character/repository/character-repository';
import type { OrfebreActionResult } from '../types/orfebre-action-result.type';
import { OrfebreActionsService } from './orfebre-actions.service';
import { MissionProgressService } from '../../../misiones/services/mission-progress.service';
import { MissionRewardDeliveryService } from '../../../misiones/services/mission-reward-delivery.service';
import type { MissionEvent } from '../../../misiones/types/mission-event.types';
import type { MissionAction } from 'netim2-shared';

type StoneAddedAction = Extract<MissionAction, { event: 'equipment_stone_added' }>;

/** Autoriza y guarda las acciones del orfebre junto con su consumo de inventario. */
@Injectable()
export class OrfebreOrchestratorService {
    constructor(
        private readonly actions: OrfebreActionsService,
        private readonly repository: CharacterRepository,
        private readonly mapper: CharacterMapper,
        @InjectConnection() private readonly connection: Connection,
        private readonly missions: MissionProgressService,
        private readonly deliveries: MissionRewardDeliveryService,
    ) {}

    /** Autoriza y guarda los nuevos slots junto con el consumo del material. */
    rerollStoneSlots(characterId: string, accountId: string, request: RerollStoneSlotsRequest): Promise<RerollStoneSlotsResponse> {
        return this.execute(characterId, accountId, character => this.actions.rerollStoneSlots(character, request));
    }

    /** Registra cada intento válido y, si tiene éxito, también la inserción; persiste todo junto. */
    insertStone(characterId: string, accountId: string, request: InsertStoneRequest): Promise<InsertStoneResponse> {
        return this.execute(characterId, accountId, character => this.actions.insertStone(character, request), result => {
            const details = { itemId: result.response.item.idItem,
                stoneId: result.response.event.consumedStone.idItem as StoneAddedAction['stoneId'] };
            const events: MissionEvent[] = [{ type: 'action', action: { event: 'try_equipment_stone_added', ...details } }];
            if (result.response.event.type === 'stone_inserted') {
                events.push({ type: 'action', action: { event: 'equipment_stone_added', ...details } });
            }
            return events;
        });
    }

    /** Recupera la piedra y guarda equipo, consumible e inventario como una sola operación. */
    extractStone(characterId: string, accountId: string, request: ExtractStoneRequest): Promise<ExtractStoneResponse> {
        return this.execute(characterId, accountId, character => this.actions.extractStone(character, request));
    }

    /** Autoriza y guarda la limpieza junto con el consumo del Manual de la Piedra. */
    cleanStones(characterId: string, accountId: string, request: CleanStonesRequest): Promise<CleanStonesResponse> {
        return this.execute(characterId, accountId, character => this.actions.cleanStones(character, request));
    }

    /** Relee y autoriza dentro de la transacción para evitar cambios concurrentes perdidos. */
    private async execute<T>(characterId: string, accountId: string,
        action: (character: CharacterPersistence) => OrfebreActionResult<T>,
        getEvents: (result: OrfebreActionResult<T>) => readonly MissionEvent[] = () => []): Promise<T> {
        const session = await this.connection.startSession();
        try {
            return await session.withTransaction(async () => {
                const document = await this.repository.getCharacterById(characterId, session);
                if (String(document.user_owner) !== accountId) throw new ForbiddenException('El personaje no pertenece a esta cuenta');
                const source = this.mapper.fromDb(document);
                const result = action(source);
                const missionOption = this.missions.register({ ...source, ...result.changes }, getEvents(result));
                const delivery = this.deliveries.settle({ ...source, ...result.changes,
                    ...(missionOption ? { mission_option: missionOption } : {}),
                });
                await this.repository.updateCharacterById(characterId, { ...result.changes,
                    ...(missionOption ? { mission_option: missionOption } : {}), ...delivery.persistence,
                }, session);
                return this.deliveries.respond(result.response, delivery.updates);
            });
        } finally {
            await session.endSession();
        }
    }
}
