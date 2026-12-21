import { MissionRewardDeliveryService } from '../../../misiones/services/mission-reward-delivery.service';
import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import type { CharacterPersistence } from 'netim2-shared';
import { CharacterMapper } from '../../../character/mapper/character-mapper';
import { CharacterRepository } from '../../../character/repository/character-repository';
import type { EnchantActionResult } from '../types/enchant-action-result.type';
import type { ChangeRandomImplicitRequest, ChangeRandomImplicitResponse, EnchantItemRequest, EnchantItemResponse, LockBonusRequest, LockBonusResponse, UnlockBonusRequest, UnlockBonusResponse, RerollItemLvRequest, RerollItemLvResponse } from 'netim2-shared';
import { EnchantActionsService } from './enchant-actions.service';
import { MissionProgressService } from '../../../misiones/services/mission-progress.service';
import type { MissionEvent } from '../../../misiones/types/mission-event.types';

/** Autoriza y persiste el equipo y los materiales consumidos dentro de la misma transacción. */
@Injectable()
export class EnchantOrchestratorService {
    constructor(private readonly actions: EnchantActionsService,
        private readonly repository: CharacterRepository, private readonly mapper: CharacterMapper,
        @InjectConnection() private readonly connection: Connection,
        private readonly missions: MissionProgressService,
        private readonly deliveries: MissionRewardDeliveryService) {}

    /** Autoriza y guarda el bloqueo junto con el consumo de su material. */
    lockBonus(characterId: string, accountId: string, request: LockBonusRequest): Promise<LockBonusResponse> {
        return this.execute(characterId, accountId, character => this.actions.lockBonus(character, request));
    }

    /** Autoriza y guarda el desbloqueo junto con el consumo de su material. */
    unlockBonus(characterId: string, accountId: string, request: UnlockBonusRequest): Promise<UnlockBonusResponse> {
        return this.execute(characterId, accountId, character => this.actions.unlockBonus(character, request));
    }

    /** Autoriza y persiste el nuevo itemLv junto con el consumo del material seleccionado. */
    rerollItemLv(characterId: string, accountId: string, request: RerollItemLvRequest): Promise<RerollItemLvResponse> {
        return this.execute(characterId, accountId, character => this.actions.rerollItemLv(character, request));
    }

    /** Autoriza y guarda el cambio de implícitos aleatorios junto con el consumo del material. */
    changeRandomImplicitBonuses(characterId: string, accountId: string,
        request: ChangeRandomImplicitRequest): Promise<ChangeRandomImplicitResponse> {
        return this.execute(characterId, accountId, character => this.actions.changeRandomImplicitBonuses(character, request));
    }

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

    /** Autoriza y guarda el cambio de explícitos conservando los bloqueados. */
    changeExplicitBonuses(characterId: string, accountId: string, request: EnchantItemRequest): Promise<EnchantItemResponse> {
        return this.execute(characterId, accountId, character => this.actions.changeExplicitBonuses(character, request));
    }

    /** Autoriza y guarda el reemplazo de todos los bonus 6/7. */
    changeBonuses6_7(characterId: string, accountId: string, request: EnchantItemRequest): Promise<EnchantItemResponse> {
        return this.execute(characterId, accountId, character => this.actions.changeBonuses6_7(character, request));
    }

    /** Relee y valida propiedad dentro de la transacción; los errores no guardan consumos parciales. */
    private async execute<T extends EnchantItemResponse>(characterId: string, accountId: string,
        action: (character: CharacterPersistence) => EnchantActionResult<T>): Promise<T> {
        const session = await this.connection.startSession();
        try {
            return await session.withTransaction(async () => {
                const document = await this.repository.getCharacterById(characterId, session);
                if (String(document.user_owner) !== accountId) throw new ForbiddenException('El personaje no pertenece a esta cuenta');
                const source = this.mapper.fromDb(document);
                const result = action(source);
                const { outcome, operation, item } = result.response;
                const events: MissionEvent[] = [];
                if (outcome === 'success') {
                    if (operation === 'add_explicit' || operation === 'add_fifth' || operation === 'add_6_7') {
                        events.push({ type: 'action', action: { event: 'equipment_bonus_added', itemId: item.idItem } });
                    } else if (operation === 'change_explicit' || operation === 'change_6_7' || operation === 'change_random_implicit') {
                        events.push({ type: 'action', action: { event: 'equipment_bonus_changed', itemId: item.idItem } });
                    }
                }
                const missionOption = this.missions.register({ ...source, ...result.changes }, events);
                const delivery = this.deliveries.settle({ ...source, ...result.changes,
                    ...(missionOption ? { mission_option: missionOption } : {}),
                });
                await this.repository.updateCharacterById(characterId, { ...result.changes,
                    ...(missionOption ? { mission_option: missionOption } : {}),
                    ...delivery.persistence,
                }, session);
                return this.deliveries.respond(result.response, delivery.updates);
            });
        } finally { await session.endSession(); }
    }
}
