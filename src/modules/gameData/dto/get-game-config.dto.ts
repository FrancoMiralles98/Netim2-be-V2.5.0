import { IsMongoId } from 'class-validator';

export class GetGameConfigDto {
    @IsMongoId()
    characterId!: string;
}
