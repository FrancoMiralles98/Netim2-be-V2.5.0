import { Module } from '@nestjs/common';
import { ItemService } from './item.service';
import { ItemController } from './item.controller';
import { ItemFactory } from './factories/item-factory';
import { SharedModule } from '../shared/shared.module';
import { ItemHydrationService } from './services/item-hydration.service';
import { RandomImplicitBonusService } from './services/implicitScaling/random-implicit-bonus.service';
import { PlaneBonusCalculator } from './services/implicitScaling/plane-bonus-calculator.service';
import { ItemImplicitBonusService } from './services/implicitScaling/item-implicit-bonus.service';
import { DinamicStatsCalculatorService } from './services/implicitScaling/dinamic-stats-calculator.service';
import { ConfiguredItemBonusCalculatorService } from './services/implicitScaling/configured-item-bonus-calculator.service';
import { SpecificImplicitBonusService } from './services/implicitScaling/specific-implicit-bonus.service';
import { PiedraBonusCalculatorService } from './services/implicitScaling/piedra-bonus-calculator.service';
import { BonusModule } from '../bonus/bonus.module';
import { ItemRewardService } from '../shared/services/item-reward.service';
import { ItemDetailsService } from './services/item-details.service';

@Module({
  imports: [
    SharedModule,
    BonusModule
  ],
  controllers: [ItemController],
  providers: [
    ItemService,
    ItemRewardService,
    ItemDetailsService,
    ItemFactory,
    ItemHydrationService,
    RandomImplicitBonusService,
    PlaneBonusCalculator,
    ItemImplicitBonusService,
    DinamicStatsCalculatorService,
    ConfiguredItemBonusCalculatorService,
    SpecificImplicitBonusService,
    PiedraBonusCalculatorService
  ],
  exports: [
    ItemFactory,
    ItemService,
    ItemRewardService,
    ItemDetailsService
  ]
})
export class ItemModule {}
