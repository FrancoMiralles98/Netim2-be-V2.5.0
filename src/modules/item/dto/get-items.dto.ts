import { Type } from 'class-transformer';
import { IsArray, IsInt, IsObject, IsOptional, Max, Min, ValidateNested } from 'class-validator';
import type { ItemDetailsQuery, RewardOptions } from 'netim2-shared';
import type { ItemRewardDetailsRequest } from '../types/item-details-request.type';

export class ItemDetailsQueryDto implements ItemDetailsQuery {
    @IsInt()
    idItem!: ItemDetailsQuery['idItem'];

    @IsOptional()
    @IsInt()
    @Min(0)
    @Max(Number.MAX_SAFE_INTEGER)
    upgradeLv?: ItemDetailsQuery['upgradeLv'];

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(Number.MAX_SAFE_INTEGER)
    quantity?: ItemDetailsQuery['quantity'];

    @IsOptional()
    @IsObject()
    rewardOptions?: RewardOptions;
}

export class GetItemsDto implements ItemRewardDetailsRequest {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ItemDetailsQueryDto)
    items!: ItemDetailsQueryDto[];
}
