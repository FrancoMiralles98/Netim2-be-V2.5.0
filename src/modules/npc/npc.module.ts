import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { CharacterModule } from '../character/character.module';
import { ItemModule } from '../item/item.module';
import { ShopController } from './tiendas/controller/shop.controller';
import { ShopActionsService } from './tiendas/servicios/shop-actions.service';
import { ShopCatalogService } from './tiendas/servicios/shop-catalog.service';
import { ShopOrchestratorService } from './tiendas/servicios/shop-orchestrator.service';
import { ForgeActionsService } from './herrero/servicios/forge-actions.service';
import { ForgeOrchestratorService } from './herrero/servicios/forge-orchestrator.service';
import { ForgeCalculationService } from './herrero/servicios/forge-calculation.service';
import { ForgeController } from './herrero/controller/forge.controller';
import { SharedModule } from '../shared/shared.module';
import { OrfebreController } from './orfebre/controller/orfebre.controller';
import { OrfebreActionsService } from './orfebre/servicios/orfebre-actions.service';
import { OrfebreOrchestratorService } from './orfebre/servicios/orfebre-orchestrator.service';
import { BonusModule } from '../bonus/bonus.module';
import { EnchantController } from './encantador/controller/enchant.controller';
import { EnchantActionsService } from './encantador/servicios/enchant-actions.service';
import { EnchantOrchestratorService } from './encantador/servicios/enchant-orchestrator.service';
import { EnchantCatalogController } from './encantador/controller/enchant-catalog.controller';
import { EnchantCatalogService } from './encantador/servicios/enchant-catalog.service';
import { MisionesModule } from '../misiones/misiones.module';

@Module({
    imports: [AuthModule, CharacterModule, ItemModule, SharedModule, BonusModule, MisionesModule],
    controllers: [ShopController, ForgeController, OrfebreController, EnchantController, EnchantCatalogController],
    providers: [ShopCatalogService, ShopActionsService, ShopOrchestratorService, ForgeActionsService, ForgeOrchestratorService, ForgeCalculationService, OrfebreActionsService, OrfebreOrchestratorService, EnchantActionsService, EnchantOrchestratorService, EnchantCatalogService],
    exports: [ShopCatalogService, ShopActionsService, ShopOrchestratorService, ForgeActionsService, ForgeOrchestratorService, OrfebreActionsService, OrfebreOrchestratorService, EnchantActionsService, EnchantOrchestratorService],
})
export class NpcModule {}
