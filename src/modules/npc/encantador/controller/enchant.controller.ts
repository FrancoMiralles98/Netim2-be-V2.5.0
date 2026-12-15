import { Body, Controller, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../../../auth/guards/access-token.guard';
import type { AuthRequest } from '../../../auth/types/request/auth-request.type';
import { EnchantOrchestratorService } from '../servicios/enchant-orchestrator.service';
import { ChangeRandomImplicitDto, EnchantCharacterParamsDto, EnchantItemDto, LockBonusDto, UnlockBonusDto, RerollItemLvDto } from '../types/enchant.dto';
import type { ChangeRandomImplicitResponse, EnchantItemResponse, LockBonusResponse, UnlockBonusResponse, RerollItemLvResponse } from 'netim2-shared';

/** Acciones del encantador sobre equipo del personaje autenticado. */
@Controller('npc/encantador/characters/:characterId')
@UseGuards(AccessTokenGuard)
export class EnchantController {
    constructor(private readonly enchant: EnchantOrchestratorService) {}

    /** Bloquea un bonus explícito y, si corresponde, su contraparte. */
    @Post('explicit/lock')
    @HttpCode(HttpStatus.OK)
    async lockBonus(@Req() req: AuthRequest, @Param() params: EnchantCharacterParamsDto,
        @Body() body: LockBonusDto): Promise<{ data: LockBonusResponse }> {
        return { data: await this.enchant.lockBonus(params.characterId, req.user.accountId, body) };
    }

    /** Desbloquea un bonus explícito y, si corresponde, su contraparte. */
    @Post('explicit/unlock')
    @HttpCode(HttpStatus.OK)
    async unlockBonus(@Req() req: AuthRequest, @Param() params: EnchantCharacterParamsDto,
        @Body() body: UnlockBonusDto): Promise<{ data: UnlockBonusResponse }> {
        return { data: await this.enchant.unlockBonus(params.characterId, req.user.accountId, body) };
    }

    /** Vuelve a sortear el itemLv consumiendo el material seleccionado del inventario. */
    @Post('itemlv/reroll')
    @HttpCode(HttpStatus.OK)
    async rerollItemLv(@Req() req: AuthRequest, @Param() params: EnchantCharacterParamsDto,
        @Body() body: RerollItemLvDto): Promise<{ data: RerollItemLvResponse }> {
        return { data: await this.enchant.rerollItemLv(params.characterId, req.user.accountId, body) };
    }

    /** Cambia los implícitos aleatorios sin repetir sus referencias actuales. */
    @Post('random-implicit/change')
    @HttpCode(HttpStatus.OK)
    async changeRandomImplicitBonuses(@Req() req: AuthRequest, @Param() params: EnchantCharacterParamsDto,
        @Body() body: ChangeRandomImplicitDto): Promise<{ data: ChangeRandomImplicitResponse }> {
        return { data: await this.enchant.changeRandomImplicitBonuses(params.characterId, req.user.accountId, body) };
    }

    /** Añade bonus explícitos hasta el cuarto con el material del nivel correspondiente. */
    @Post('explicit/add')
    @HttpCode(HttpStatus.OK)
    async addExplicitBonus(@Req() req: AuthRequest, @Param() params: EnchantCharacterParamsDto,
        @Body() body: EnchantItemDto): Promise<{ data: EnchantItemResponse }> {
        return { data: await this.enchant.addExplicitBonus(params.characterId, req.user.accountId, body) };
    }

    /** Añade el quinto bonus explícito mediante la Bola Bendición. */
    @Post('explicit/add-fifth')
    @HttpCode(HttpStatus.OK)
    async addFifthBonus(@Req() req: AuthRequest, @Param() params: EnchantCharacterParamsDto,
        @Body() body: EnchantItemDto): Promise<{ data: EnchantItemResponse }> {
        return { data: await this.enchant.addFifthBonus(params.characterId, req.user.accountId, body) };
    }

    /** Reemplaza los bonus explícitos libres manteniendo la cantidad total. */
    @Post('explicit/change')
    @HttpCode(HttpStatus.OK)
    async changeExplicitBonuses(@Req() req: AuthRequest, @Param() params: EnchantCharacterParamsDto,
        @Body() body: EnchantItemDto): Promise<{ data: EnchantItemResponse }> {
        return { data: await this.enchant.changeExplicitBonuses(params.characterId, req.user.accountId, body) };
    }

    /** Añade un bonus 6/7 hasta el límite del equipo. */
    @Post('6-7/add')
    @HttpCode(HttpStatus.OK)
    async addBonus6_7(@Req() req: AuthRequest, @Param() params: EnchantCharacterParamsDto,
        @Body() body: EnchantItemDto): Promise<{ data: EnchantItemResponse }> {
        return { data: await this.enchant.addBonus6_7(params.characterId, req.user.accountId, body) };
    }

    /** Reemplaza todos los bonus 6/7 manteniendo su cantidad. */
    @Post('6-7/change')
    @HttpCode(HttpStatus.OK)
    async changeBonuses6_7(@Req() req: AuthRequest, @Param() params: EnchantCharacterParamsDto,
        @Body() body: EnchantItemDto): Promise<{ data: EnchantItemResponse }> {
        return { data: await this.enchant.changeBonuses6_7(params.characterId, req.user.accountId, body) };
    }
}
