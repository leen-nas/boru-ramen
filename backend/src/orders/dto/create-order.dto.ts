import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { OrderType } from '../entities/order.entity';

class OrderItemInputDto {
  @ApiProperty({ example: 1, description: 'MenuItem id' })
  @IsInt()
  @Min(1)
  menuItemId: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1, { message: 'quantity must be at least 1' })
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ enum: OrderType, example: OrderType.DINE_IN })
  @IsEnum(OrderType, {
    message: 'orderType must be one of: dine_in, pickup, delivery',
  })
  orderType: OrderType;

  @ApiPropertyOptional({
    example: 12,
    description: 'Required (and only meaningful) when orderType is dine_in',
  })
  // Only validated/required when orderType is dine_in — pickup/delivery
  // orders can omit it entirely.
  @ValidateIf((dto: CreateOrderDto) => dto.orderType === OrderType.DINE_IN)
  @IsInt({ message: 'tableNumber is required for dine_in orders' })
  @Min(1)
  tableNumber?: number;

  @ApiPropertyOptional({
    example: 3,
    description:
      'One of your saved address ids. Required (and only meaningful) when orderType is delivery.',
  })
  @ValidateIf((dto: CreateOrderDto) => dto.orderType === OrderType.DELIVERY)
  @IsInt({ message: 'addressId is required for delivery orders' })
  @Min(1)
  addressId?: number;

  @ApiPropertyOptional({
    example: '+961 71 234 567',
    description:
      "Only required if you don't already have a phone number saved on your profile. Otherwise the saved one is used.",
  })
  @IsOptional()
  @IsString()
  @Matches(/^[+\d][\d\s()-]{6,19}$/, {
    message: 'contactPhone must be a valid phone number',
  })
  contactPhone?: string;

  @ApiProperty({ type: [OrderItemInputDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'an order must contain at least one item' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items: OrderItemInputDto[];
}
