import { IsIn, IsString } from 'class-validator';
import type { subTypeEquip } from 'netim2-shared';
import type { GetEnchantBonusesRequest } from 'netim2-shared';
import { ENCHANT_EQUIPMENT_TYPES } from '../config/enchant.config';

export class GetEnchantBonusesDto implements GetEnchantBonusesRequest {
    @IsString()
    @IsIn(ENCHANT_EQUIPMENT_TYPES)
    subTypeEquip!: subTypeEquip;
}
