import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../../../auth/guards/access-token.guard';
import { EnchantCatalogService } from '../servicios/enchant-catalog.service';
import { GetEnchantBonusesDto } from '../types/get-enchant-bonuses.dto';
import type { GetEnchantBonusesResponse } from 'netim2-shared';

/** Catálogo autenticado del encantador, independiente de un personaje o ítem concreto. */
@Controller('npc/encantador')
@UseGuards(AccessTokenGuard)
export class EnchantCatalogController {
    constructor(private readonly catalog: EnchantCatalogService) {}

    /** Lista todos los bonus genéricos y 6/7 admitidos por el tipo de equipo. */
    @Get('bonuses')
    getBonuses(@Query() query: GetEnchantBonusesDto): { data: GetEnchantBonusesResponse } {
        return { data: this.catalog.getBonuses(query) };
    }
}
