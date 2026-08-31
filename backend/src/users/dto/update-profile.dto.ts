import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Jane Doe' })
  @IsOptional()
  @IsString()
  @MinLength(1, { message: 'name cannot be empty' })
  @MaxLength(150)
  name?: string;

  @ApiPropertyOptional({
    example: '+961 71 234 567',
    description: 'Contact number used for order updates',
  })
  @IsOptional()
  @IsString()
  // Deliberately permissive (digits, spaces, +, -, parens) rather than a
  // strict Lebanese-carrier-prefix regex — good enough to catch typos
  // without rejecting real numbers formatted slightly differently.
  @Matches(/^[+\d][\d\s()-]{6,19}$/, {
    message: 'phone must be a valid phone number',
  })
  phone?: string;
}
