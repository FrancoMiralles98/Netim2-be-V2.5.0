import { IsMongoId } from 'class-validator';

export class CharacterOnboardingParamsDto {
    @IsMongoId()
    id!: string;
}
