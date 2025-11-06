import { IsString, IsNumber, IsDateString, IsOptional, IsBoolean, IsObject, ValidateNested, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

class PricingRuleDto {
  @IsBoolean()
  enabled!: boolean;

  @IsNumber()
  @Min(0)
  @Max(1)
  weight!: number;
}

class TimeBasedRuleDto extends PricingRuleDto {
  @IsObject()
  rules!: Array<{ daysOut: number; multiplier: number }>;
}

class DemandBasedRuleDto extends PricingRuleDto {
  @IsNumber()
  threshold!: number;

  @IsNumber()
  multiplier!: number;

  @IsNumber()
  timeWindow!: number;
}

class InventoryBasedRuleDto extends PricingRuleDto {
  @IsNumber()
  threshold!: number;

  @IsNumber()
  multiplier!: number;
}

class PricingRulesDto {
  @ValidateNested()
  @Type(() => TimeBasedRuleDto)
  timeBased!: TimeBasedRuleDto;

  @ValidateNested()
  @Type(() => DemandBasedRuleDto)
  demandBased!: DemandBasedRuleDto;

  @ValidateNested()
  @Type(() => InventoryBasedRuleDto)
  inventoryBased!: InventoryBasedRuleDto;
}

export class UpdateEventDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  venue?: string;

  @IsOptional()
  @IsDateString()
  eventDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  totalTickets?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  basePrice?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  priceFloor?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  priceCeiling?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => PricingRulesDto)
  pricingRules?: PricingRulesDto;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}





