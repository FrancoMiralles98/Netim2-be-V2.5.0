import { Controller, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { CharacterPersistence } from 'netim2-shared';
import { AccessTokenGuard } from '../../auth/guards/access-token.guard';
import type { AuthRequest } from '../../auth/types/request/auth-request.type';
import { CharacterOnboardingParamsDto } from '../dto/character-onboarding-params.dto';
import { CharacterOnboardingService } from '../services/onboarding/character-onboarding.service';

/** Expone la finalización del inicio para el personaje de la cuenta autenticada. */
@Controller('character/:id/onboarding')
@UseGuards(AccessTokenGuard)
export class CharacterOnboardingController {
    constructor(private readonly onboarding: CharacterOnboardingService) {}

    /** Completa el inicio del personaje y devuelve el indicador actualizado. */
    @Post('complete')
    @HttpCode(HttpStatus.OK)
    async completeOnboarding(@Req() request: AuthRequest, @Param() params: CharacterOnboardingParamsDto):
        Promise<{ data: Pick<CharacterPersistence, 'beginning'> }> {
        return { data: await this.onboarding.completeOnboarding(params.id, request.user.accountId) };
    }
}
