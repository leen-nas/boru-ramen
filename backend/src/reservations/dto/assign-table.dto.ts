import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class AssignTableDto {
  @ApiProperty({ example: 12 })
  @IsInt()
  @Min(1)
  tableNumber: number;
}
