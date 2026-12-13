import { Module } from '@nestjs/common';
import { BonusModule } from '../bonus/bonus.module';
import { ItemModule } from '../item/item.module';
import { ItemRewardService } from './services/item-reward.service';

/** Separa la coordinación de recompensas de SharedModule, usado por item y bonus. */
@Module({
    imports: [ItemModule, BonusModule],
    providers: [ItemRewardService],
    exports: [ItemRewardService],
})
export class ItemRewardModule {}
