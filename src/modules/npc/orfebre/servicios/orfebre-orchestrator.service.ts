import type { CleanStonesRequest, CleanStonesResponse, ExtractStoneRequest, ExtractStoneResponse, CharacterPersistence, InsertStoneRequest, InsertStoneResponse, RerollStoneSlotsRequest, RerollStoneSlotsResponse } from 'netim2-shared';
import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { CharacterMapper } from '../../../character/mapper/character-mapper';
import { CharacterRepository } from '../../../character/repository/character-repository';
import type { OrfebreActionResult } from '../types/orfebre-action-result.type';
import { OrfebreActionsService } from './orfebre-actions.service';

/** Autoriza y guarda las acciones del orfebre junto con su consumo de inventario. */
@Injectable()
export class OrfebreOrchestratorService {
    constructor(
        private readonly actions: OrfebreActionsService,
        private readonly repository: CharacterRepository,
        private readonly mapper: CharacterMapper,
        @InjectConnection() private readonly connection: Connection,
    ) {}

    /** Autoriza y guarda los nuevos slots junto con el consumo del material. */
    rerollStoneSlots(characterId: string, accountId: string, request: RerollStoneSlotsRequest): Promise<RerollStoneSlotsResponse> {
        return this.execute(characterId, accountId, character => this.actions.rerollStoneSlots(character, request));
    }

    /** Inserta para el personaje de la cuenta autenticada y persiste todo en una transacción. */
    insertStone(characterId: string, accountId: string, request: InsertStoneRequest): Promise<InsertStoneResponse> {
        return this.execute(characterId, accountId, character => this.actions.insertStone(character, request));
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
        action: (character: CharacterPersistence) => OrfebreActionResult<T>): Promise<T> {
        const session = await this.connection.startSession();
        try {
            return await session.withTransaction(async () => {
                const document = await this.repository.getCharacterById(characterId, session);
                if (String(document.user_owner) !== accountId) throw new ForbiddenException('El personaje no pertenece a esta cuenta');
                const result = action(this.mapper.fromDb(document));
                await this.repository.updateCharacterById(characterId, result.changes, session);
                return result.response;
            });
        } finally {
            await session.endSession();
        }
    }
}
