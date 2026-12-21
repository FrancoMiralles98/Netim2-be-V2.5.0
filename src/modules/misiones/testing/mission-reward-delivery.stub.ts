import { CharacterMapper } from '../../character/mapper/character-mapper';
import type { UpdateStatsService } from '../../character/services/stats/update-stats.service';
import { MissionProgressService } from '../services/mission-progress.service';
import { MissionRewardDeliveryService } from '../services/mission-reward-delivery.service';
import type { MissionRewardService } from '../services/mission-reward.service';
import type { CharacterPersistence } from 'netim2-shared';

/** Aísla las pruebas anteriores de acciones sin recompensas de misión configuradas. */
export function stubMissionRewardDelivery(): MissionRewardDeliveryService {
    const rewards = { raceEquipmentRewards: () => [], grant: () => {
        throw new Error('La prueba requiere el servicio real de recompensas');
    } };
    const service = new MissionRewardDeliveryService(rewards as unknown as MissionRewardService,
        new MissionProgressService(), new CharacterMapper(), {} as UpdateStatsService);
    service.settle = (character: CharacterPersistence) => ({ character, changes: {}, persistence: {}, updates: undefined });
    return service;
}
