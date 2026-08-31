import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Noodles', description: 'Category display name' })
  @IsString()
  @IsNotEmpty({ message: 'name is required and cannot be empty' })
  name: string;

  @ApiPropertyOptional({
    example: 0,
    description: 'Lower numbers appear first on the menu',
    default: 0,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;
}
