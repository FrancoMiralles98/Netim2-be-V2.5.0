import type { PreviewForgeUpgradeRequest, UpgradeForgeItemRequest, IdItemList } from 'netim2-shared';
import { IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, Matches, Max, Min } from 'class-validator';

export class ForgeCharacterParamsDto {
    @IsMongoId()
    characterId!: string;
}

export class PreviewForgeUpgradeDto implements PreviewForgeUpgradeRequest {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    itemId!: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    modifierItemId?: string;
}

export class UpgradeForgeItemDto implements UpgradeForgeItemRequest {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    itemId!: string;

    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(Number.MAX_SAFE_INTEGER)
    modifierIdItem?: IdItemList;
}
