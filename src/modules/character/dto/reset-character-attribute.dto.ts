import { IsIn } from 'class-validator';
import type { ResetCharacterAttributeRequest } from 'netim2-shared';

export class ResetCharacterAttributeDto implements ResetCharacterAttributeRequest {
    @IsIn(['STR', 'INT', 'DEX', 'VIT'])
    attribute!: ResetCharacterAttributeRequest['attribute'];
}
