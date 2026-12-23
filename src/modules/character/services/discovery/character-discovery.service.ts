import { BadRequestException, Injectable } from '@nestjs/common';
import type { DiscoveryWorld, IdMobList, MobType, UbicationNames } from 'netim2-shared';
import { BASE_DISCOVERY_WORLD } from '../../const/characterProps/base-discovery-world.const';

/** Gestiona el progreso de descubrimiento por zona del personaje. */
@Injectable()
export class CharacterDiscoveryService {
    /** Tras una victoria sobre mob o boss, conserva el mayor discovery; no suma puntos ni modifica la entrada. */
    updateDiscovery(discoveryWorld: DiscoveryWorld, idMob: IdMobList, discovery: number,
        zone: UbicationNames, enemyType: MobType['enemie_type']): DiscoveryWorld {
        const updated = { ...discoveryWorld };
        if (enemyType !== 'mob' && enemyType !== 'boss') return updated;
        if (!Object.hasOwn(BASE_DISCOVERY_WORLD, zone)) return updated;
        const worldZone = zone as keyof DiscoveryWorld;
        const current = updated[worldZone] ?? 0;
        if (!Number.isSafeInteger(discovery) || discovery < 0 || !Number.isSafeInteger(current) || current < 0) {
            throw new BadRequestException(`El descubrimiento del personaje o del mob ${idMob} no es válido`);
        }
        updated[worldZone] = Math.max(current, discovery);
        return updated;
    }
}
