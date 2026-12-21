import { Module } from '@nestjs/common';
import { GameDatasService } from './game-datas.service';
import { GameDatasController } from './game-datas.controller';
import { AuthModule } from '../auth/auth.module';
import { CharacterModule } from '../character/character.module';
import { ItemModule } from '../item/item.module';
import { BonusModule } from '../bonus/bonus.module';
import { MisionesModule } from '../misiones/misiones.module';

@Module({
  imports: [AuthModule,CharacterModule,ItemModule,BonusModule,MisionesModule],
  controllers: [GameDatasController],
  providers: [GameDatasService],
})
export class GameDatasModule {}
