import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateRepairQuoteDto {
  @IsInt()
  @Min(0)
  @Max(2147483647)
  priceMinor!: number;

  @IsString()
  @MinLength(10)
  @MaxLength(3000)
  scope!: string;

  @IsInt()
  @Min(1)
  @Max(8760)
  estimatedCompletionHours!: number;

  @IsIn(['SHOP', 'CUSTOMER_LOCATION'])
  serviceMode!: 'SHOP' | 'CUSTOMER_LOCATION';

  @IsBoolean()
  diagnosticRequired!: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  diagnosticFeeMinor?: number;

  @IsBoolean()
  diagnosticFeeCredited!: boolean;

  @IsIn(['CUSTOMER_PURCHASES', 'TECHNICIAN_SUPPLIES'])
  partsArrangement!: 'CUSTOMER_PURCHASES' | 'TECHNICIAN_SUPPLIES';

  @IsString()
  @MinLength(5)
  @MaxLength(2000)
  terms!: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  warranty?: string;
}
