import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateAddressDto {
  @ApiProperty({ example: 'Home' })
  @IsString()
  @IsNotEmpty({ message: 'label is required' })
  @MaxLength(50)
  label: string;

  @ApiProperty({ example: 'Achrafieh, Beirut' })
  @IsString()
  @IsNotEmpty({ message: 'area is required' })
  @MaxLength(100)
  area: string;

  @ApiProperty({ example: 'Rue Gouraud' })
  @IsString()
  @IsNotEmpty({ message: 'street is required' })
  @MaxLength(150)
  street: string;

  @ApiProperty({ example: 'Azar Building' })
  @IsString()
  @IsNotEmpty({ message: 'building is required' })
  @MaxLength(100)
  building: string;

  @ApiPropertyOptional({ example: '3rd floor' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  floor?: string;

  @ApiPropertyOptional({ example: 'Next to Souk el Tayeb' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  landmark?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
