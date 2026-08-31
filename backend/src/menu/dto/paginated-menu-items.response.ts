import { ApiProperty } from '@nestjs/swagger';
import { MenuItem } from '../entities/menu-item.entity';

// Documents the shape of GET /menu responses for Swagger. Wrapping the
// array with pagination metadata (rather than returning a bare array)
// lets the frontend know the total count without a separate request.
export class PaginatedMenuItemsResponse {
  @ApiProperty({ type: () => MenuItem, isArray: true })
  data: MenuItem[];

  @ApiProperty({ example: 42, description: 'Total items matching the query' })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}
