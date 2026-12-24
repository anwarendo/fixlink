import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateRepairRequestDto {
  @IsUUID()
  marketId!: string;

  @IsUUID()
  categoryId!: string;

  @IsUUID()
  serviceAreaId!: string;

  @IsIn(['SHOP', 'CUSTOMER_LOCATION', 'EITHER'])
  servicePreference!: 'SHOP' | 'CUSTOMER_LOCATION' | 'EITHER';

  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  description!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  deviceBrand?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  deviceModel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  customerAddress?: string;

  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-90)
  @Max(90)
  customerLatitude?: number;

  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-180)
  @Max(180)
  customerLongitude?: number;
}
