import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsUUID,
  ValidateNested,
} from 'class-validator';

export class ApplyMarketDto {
  @IsUUID('4')
  marketId!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(30)
  @ArrayUnique()
  @IsUUID('4', { each: true })
  categoryIds!: string[];
}

export class ApplyTechnicianDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ArrayUnique((market: ApplyMarketDto) => market.marketId)
  @ValidateNested({ each: true })
  @Type(() => ApplyMarketDto)
  markets!: ApplyMarketDto[];
}
