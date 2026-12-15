import type { CleanStonesRequest, ExtractStoneRequest, InsertStoneRequest, RerollStoneSlotsRequest } from 'netim2-shared';
import { IsMongoId, IsNotEmpty, IsString, Matches, IsUUID } from 'class-validator';

export class OrfebreCharacterParamsDto {
    @IsMongoId()
    characterId!: string;
}

export class RerollStoneSlotsDto implements RerollStoneSlotsRequest {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    equipmentItemId!: string;

    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    materialItemId!: string;
}

export class InsertStoneDto implements InsertStoneRequest {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    equipmentItemId!: string;

    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    stoneItemId!: string;
}

export class ExtractStoneDto implements ExtractStoneRequest {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    equipmentItemId!: string;

    @IsUUID()
    stoneId!: string;
}

export class CleanStonesDto implements CleanStonesRequest {
    @IsString()
    @IsNotEmpty()
    @Matches(/\S/)
    equipmentItemId!: string;

    @IsUUID()
    stoneId!: string;
}
