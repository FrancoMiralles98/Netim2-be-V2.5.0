import { IsMongoId, IsNotEmpty, IsString, Matches } from 'class-validator';
import type { EnchantItemRequest } from './shared.types';

export class EnchantCharacterParamsDto {
    @IsMongoId()
    characterId!: string;
}

export class EnchantItemDto implements EnchantItemRequest {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    itemId!: string;
}
