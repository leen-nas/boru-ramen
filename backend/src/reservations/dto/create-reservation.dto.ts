import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

// Customers set date/time/partySize/notes only — tableNumber and status
// are staff-controlled (see AssignTableDto / UpdateReservationStatusDto).
export class CreateReservationDto {
  @ApiProperty({ example: '2026-08-20', description: 'YYYY-MM-DD' })
  @IsDateString(
    { strict: true },
    { message: 'date must be a valid date in YYYY-MM-DD format' },
  )
  date: string;

  @ApiProperty({ example: '19:30', description: '24-hour HH:MM' })
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'time must be in 24-hour HH:MM format, e.g. "19:30"',
  })
  time: string;

  @ApiProperty({ example: 4, minimum: 1, maximum: 20 })
  @IsInt()
  @Min(1, { message: 'partySize must be at least 1' })
  @Max(20, {
    message:
      'partySize cannot exceed 20. Please call the restaurant directly for larger groups',
  })
  partySize: number;

  @ApiPropertyOptional({ example: 'Window seat please' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
