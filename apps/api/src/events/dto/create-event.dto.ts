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

export class CreateEventDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  venue!: string;

  @IsDateString()
  eventDate!: string;

  @IsNumber()
  @Min(1)
  totalTickets!: number;

  @IsNumber()
  @Min(0)
  basePrice!: number;

  @IsNumber()
  @Min(0)
  priceFloor!: number;

  @IsNumber()
  @Min(0)
  priceCeiling!: number;

  @ValidateNested()
  @Type(() => PricingRulesDto)
  pricingRules!: PricingRulesDto;
}
