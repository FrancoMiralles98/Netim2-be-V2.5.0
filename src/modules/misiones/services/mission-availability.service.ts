import { Injectable } from '@nestjs/common';
import { getMissionStatus } from 'netim2-shared';
import type { CharacterPersistence, GameConfigResponse } from 'netim2-shared';
import { MISSION_LIST } from '../const';
import { readMissionOption } from './utils/read-mission-option';

/** Consulta la disponibilidad de misiones sin cargar recompensas ni modificar el progreso. */
@Injectable()
export class MissionAvailabilityService {
    /** Devuelve solo las misiones aceptables según requisitos y estado actual del personaje. */
    getAvailableMissions(character: Pick<CharacterPersistence, 'lv' | 'especialidad' | 'mission_option'>,
        now = new Date()): GameConfigResponse['missions'] {
        const state = { ...character, mission_option: readMissionOption(character.mission_option) };
        return MISSION_LIST.filter(mission => getMissionStatus(mission, state, now) === 'available')
            .map(({ id, owner, category }) => ({ id, owner, category }));
    }
}
