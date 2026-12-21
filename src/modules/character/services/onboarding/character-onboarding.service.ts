import { ForbiddenException, Injectable } from '@nestjs/common';
import type { CharacterPersistence } from 'netim2-shared';
import { CharacterRepository } from '../../repository/character-repository';

/** Gestiona la finalización del inicio del personaje. */
@Injectable()
export class CharacterOnboardingService {
    constructor(private readonly characters: CharacterRepository) {}

    /** Verifica propiedad y guarda únicamente beginning en false; admite solicitudes repetidas. */
    async completeOnboarding(characterId: string, accountId: string): Promise<Pick<CharacterPersistence, 'beginning'>> {
        const character = await this.characters.getCharacterById(characterId);
        if (String(character.user_owner) !== accountId) {
            throw new ForbiddenException('El personaje no pertenece a esta cuenta');
        }
        await this.characters.updateCharacterById(characterId, { beginning: false });
        return { beginning: false };
    }
}
