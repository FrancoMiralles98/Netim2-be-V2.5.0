import { Module } from '@nestjs/common';
import { ItemModule } from '../item/item.module';

/** Expone la resolución de recompensas sin introducir dependencias en SharedModule. */
@Module({
    imports: [ItemModule],
    exports: [ItemModule],
})
export class ItemRewardModule {}
