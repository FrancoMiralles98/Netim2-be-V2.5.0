import { Module } from '@nestjs/common';
import { MisionesService } from './misiones.service';
import { ItemModule } from '../item/item.module';
import { MobModule } from '../mob/mob.module';
import { MissionCatalogService } from './services/mission-catalog.service';
import { MissionProgressService } from './services/mission-progress.service';
import { MissionRewardService } from './services/mission-reward.service';
import { ItemRewardModule } from '../shared/item-reward.module';
import { MissionAvailabilityService } from './services/mission-availability.service';

@Module({
  imports: [
    ItemRewardModule,
    ItemModule,
    MobModule,
  ],
  providers: [
    MissionAvailabilityService,
    MisionesService,
    MissionCatalogService,
    MissionProgressService,
    MissionRewardService
  ],
  exports: [
    MissionAvailabilityService,
    MisionesService,
    MissionCatalogService,
    MissionProgressService,
    MissionRewardService,
  ]
})
export class MisionesModule {}
