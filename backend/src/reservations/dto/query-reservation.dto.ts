import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class QueryReservationDto {
  @ApiPropertyOptional({
    example: '2026-08-20',
    description:
      'Filter to reservations on this date (e.g. "today\'s reservations")',
  })
  @IsOptional()
  @IsDateString(
    { strict: true },
    { message: 'date must be in YYYY-MM-DD format' },
  )
  date?: string;
}
