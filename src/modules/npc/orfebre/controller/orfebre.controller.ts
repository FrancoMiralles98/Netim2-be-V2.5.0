import type { CleanStonesResponse, ExtractStoneResponse, InsertStoneResponse, RerollStoneSlotsResponse } from 'netim2-shared';
import { Body, Controller, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../../../auth/guards/access-token.guard';
import type { AuthRequest } from '../../../auth/types/request/auth-request.type';
import { OrfebreOrchestratorService } from '../servicios/orfebre-orchestrator.service';
import { CleanStonesDto, ExtractStoneDto, InsertStoneDto, OrfebreCharacterParamsDto, RerollStoneSlotsDto } from '../types/orfebre.dto';

/** Expone las acciones disponibles del orfebre para el personaje autenticado. */
@Controller('npc/orfebre/characters/:characterId')
@UseGuards(AccessTokenGuard)
export class OrfebreController {
    constructor(private readonly orfebre: OrfebreOrchestratorService) {}

    /** Sortea los slots del equipo y devuelve el evento y el consumo del material. */
    @Post('slots/reroll')
    @HttpCode(HttpStatus.OK)
    async rerollStoneSlots(@Req() request: AuthRequest, @Param() params: OrfebreCharacterParamsDto,
        @Body() body: RerollStoneSlotsDto): Promise<{ data: RerollStoneSlotsResponse }> {
        return { data: await this.orfebre.rerollStoneSlots(params.characterId, request.user.accountId, body) };
    }

    /** Limpia los slots con piedras rotas y devuelve el equipo y el consumo finales. */
    @Post('clean')
    @HttpCode(HttpStatus.OK)
    async cleanStones(@Req() request: AuthRequest, @Param() params: OrfebreCharacterParamsDto,
        @Body() body: CleanStonesDto): Promise<{ data: CleanStonesResponse }> {
        return { data: await this.orfebre.cleanStones(params.characterId, request.user.accountId, body) };
    }

    /** Extrae una piedra y devuelve el equipo, la piedra recuperada y los consumos. */
    @Post('extract')
    @HttpCode(HttpStatus.OK)
    async extractStone(@Req() request: AuthRequest, @Param() params: OrfebreCharacterParamsDto,
        @Body() body: ExtractStoneDto): Promise<{ data: ExtractStoneResponse }> {
        return { data: await this.orfebre.extractStone(params.characterId, request.user.accountId, body) };
    }

    /** Inserta una piedra y devuelve el evento y los cambios finales del inventario. */
    @Post('insert')
    @HttpCode(HttpStatus.OK)
    async insertStone(@Req() request: AuthRequest, @Param() params: OrfebreCharacterParamsDto,
        @Body() body: InsertStoneDto): Promise<{ data: InsertStoneResponse }> {
        return { data: await this.orfebre.insertStone(params.characterId, request.user.accountId, body) };
    }
}
