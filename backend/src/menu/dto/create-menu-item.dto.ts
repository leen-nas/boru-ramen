import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateMenuItemDto {
  @ApiProperty({ example: 'Tonkotsu Ramen' })
  @IsString()
  @IsNotEmpty({ message: 'name is required and cannot be empty' })
  @MaxLength(150)
  name: string;

  @ApiPropertyOptional({
    example: 'Pork bone broth, simmered 18 hours. Chashu, soft egg, scallion.',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 13.5,
    description: 'Price in USD, must be a positive number (max 2 decimals)',
  })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'price must be a number with at most 2 decimal places' },
  )
  @IsPositive({ message: 'price must be a positive number' })
  price: number;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/tonkotsu.jpg' })
  @IsOptional()
  @IsUrl({}, { message: 'image must be a valid URL' })
  image?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  available?: boolean;

  @ApiPropertyOptional({
    example: ['contains-gluten', 'contains-egg'],
    type: [String],
    description:
      'Freeform dietary/ingredient labels, not promotional copy (see badge)',
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({
    example: 2,
    description: '0 = not spicy, 1 = mild, 2 = medium, 3 = hot',
    minimum: 0,
    maximum: 3,
    default: 0,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(3, { message: 'spiceLevel must be between 0 (not spicy) and 3 (hot)' })
  spiceLevel?: number;

  @ApiPropertyOptional({
    example: 12,
    description: 'Roughly how long this takes to prepare, in minutes',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  prepTimeMinutes?: number;

  @ApiPropertyOptional({
    example: 'Best Seller',
    description:
      'Promotional label shown on the menu card, e.g. "Best Seller" or "New"',
  })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  badge?: string;

  @ApiProperty({
    example: 1,
    description: 'ID of an existing category this item belongs to',
  })
  @IsInt()
  @Min(1)
  categoryId: number;
}
