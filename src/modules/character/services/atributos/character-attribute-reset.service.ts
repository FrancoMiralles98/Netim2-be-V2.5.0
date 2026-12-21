import { BadRequestException, Injectable } from '@nestjs/common';
import type { CharacterPersistence } from 'netim2-shared';
import { CHARACTER_ATTRIBUTE_RESET_CONFIG } from '../../config/character-reset.config';
import { ATTRIBUTE_BASE_BY_RACE } from '../../const/statsProgress/attribute-base-by-race.const';
import type { ResetCharacterAttributeRequest, ResetCharacterAttributeResponse } from 'netim2-shared';
import { consumeResetMaterial } from '../../utils/consume-reset-material';
import { UpdateStatsService } from '../stats/update-stats.service';

@Injectable()
export class CharacterAttributeResetService {
    constructor(private readonly stats: UpdateStatsService) {}

    /** Restaura un atributo a su base racial, devolviendo solo puntos invertidos. No persiste. */
    resetAttribute(character: CharacterPersistence, request: ResetCharacterAttributeRequest): {
        character: CharacterPersistence; response: ResetCharacterAttributeResponse;
    } {
        const attribute = request?.attribute;
        if (!Object.hasOwn(CHARACTER_ATTRIBUTE_RESET_CONFIG, attribute)) {
            throw new BadRequestException('El atributo debe ser STR, INT, DEX o VIT');
        }
        const base = ATTRIBUTE_BASE_BY_RACE[character.raza]?.[attribute];
        const current = character.atributos[attribute]?.lvPoints;
        const refundedPoints = current - base;
        const available = character.puntos_atributos;
        if (!Number.isSafeInteger(current) || !Number.isSafeInteger(base) ||
            !Number.isSafeInteger(refundedPoints) || refundedPoints <= 0) {
            throw new BadRequestException('El atributo no tiene puntos invertidos para restablecer');
        }
        if (!Number.isSafeInteger(available) || available < 0 || !Number.isSafeInteger(available + refundedPoints)) {
            throw new BadRequestException('Los puntos de atributo disponibles no son válidos');
        }
        const updated = structuredClone(character);
        const { inventario, updatedItems } = consumeResetMaterial(updated.inventario, CHARACTER_ATTRIBUTE_RESET_CONFIG[attribute]);
        updated.inventario = inventario;
        updated.atributos[attribute].lvPoints = base;
        updated.puntos_atributos += refundedPoints;
        const equipment = { 1: updated.equipo_1, 2: updated.equipo_2, 3: updated.equipo_3 }[updated.equipo_selected];
        if (!equipment) throw new BadRequestException('El equipo seleccionado no es válido');
        const { stats, attributes } = this.stats.updateStats(updated.stats, updated.raza, equipment, updated.atributos,
            updated.buffos, updated.lv, updated.especialidad, updated.reino);
        updated.stats = stats;
        updated.atributos = attributes;
        return { character: updated, response: { attribute, refundedPoints, puntos_atributos: updated.puntos_atributos,
            stats, attributes, updatedItems } };
    }
}
