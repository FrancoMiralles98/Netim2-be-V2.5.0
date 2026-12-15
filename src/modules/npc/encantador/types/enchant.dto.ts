import { IsMongoId, IsNotEmpty, IsString, Matches } from 'class-validator';
import type { ChangeRandomImplicitRequest, EnchantItemRequest, LockBonusRequest, UnlockBonusRequest, RerollItemLvRequest } from 'netim2-shared';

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

export class ChangeRandomImplicitDto extends EnchantItemDto implements ChangeRandomImplicitRequest {}

export class LockBonusDto extends EnchantItemDto implements LockBonusRequest {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    bonusRef!: LockBonusRequest['bonusRef'];
}

export class UnlockBonusDto extends LockBonusDto implements UnlockBonusRequest {}

export class RerollItemLvDto extends EnchantItemDto implements RerollItemLvRequest {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    materialItemId!: string;
}
