import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import type { CharacterPersistence } from 'netim2-shared';
import { CharacterMapper } from '../../../character/mapper/character-mapper';
import { CharacterRepository } from '../../../character/repository/character-repository';
import type { EnchantActionResult } from '../types/enchant-action-result.type';
import type { EnchantItemRequest, EnchantItemResponse } from '../types/shared.types';
import { EnchantActionsService } from './enchant-actions.service';

/** Autoriza y persiste el equipo y los materiales consumidos dentro de la misma transacción. */
@Injectable()
export class EnchantOrchestratorService {
    constructor(private readonly actions: EnchantActionsService,
        private readonly repository: CharacterRepository, private readonly mapper: CharacterMapper,
        @InjectConnection() private readonly connection: Connection) {}

    /** Autoriza y guarda la adición de bonus genéricos hasta el cuarto. */
    addExplicitBonus(characterId: string, accountId: string, request: EnchantItemRequest): Promise<EnchantItemResponse> {
        return this.execute(characterId, accountId, character => this.actions.addExplicitBonus(character, request));
    }

    /** Autoriza y guarda el quinto bonus junto con el consumo de su material. */
    addFifthBonus(characterId: string, accountId: string, request: EnchantItemRequest): Promise<EnchantItemResponse> {
        return this.execute(characterId, accountId, character => this.actions.addFifthBonus(character, request));
    }

    /** Autoriza y guarda la adición de un bonus 6/7. */
    addBonus6_7(characterId: string, accountId: string, request: EnchantItemRequest): Promise<EnchantItemResponse> {
        return this.execute(characterId, accountId, character => this.actions.addBonus6_7(character, request));
    }

    /** Autoriza y guarda el reemplazo de todos los bonus explícitos. */
    changeExplicitBonuses(characterId: string, accountId: string, request: EnchantItemRequest): Promise<EnchantItemResponse> {
        return this.execute(characterId, accountId, character => this.actions.changeExplicitBonuses(character, request));
    }

    /** Autoriza y guarda el reemplazo de todos los bonus 6/7. */
    changeBonuses6_7(characterId: string, accountId: string, request: EnchantItemRequest): Promise<EnchantItemResponse> {
        return this.execute(characterId, accountId, character => this.actions.changeBonuses6_7(character, request));
    }

    /** Relee y valida propiedad dentro de la transacción; los errores no guardan consumos parciales. */
    private async execute(characterId: string, accountId: string,
        action: (character: CharacterPersistence) => EnchantActionResult): Promise<EnchantItemResponse> {
        const session = await this.connection.startSession();
        try {
            return await session.withTransaction(async () => {
                const document = await this.repository.getCharacterById(characterId, session);
                if (String(document.user_owner) !== accountId) throw new ForbiddenException('El personaje no pertenece a esta cuenta');
                const result = action(this.mapper.fromDb(document));
                await this.repository.updateCharacterById(characterId, result.changes, session);
                return result.response;
            });
        } finally { await session.endSession(); }
    }
}
