import { PartialType } from '@nestjs/swagger';
import { CreateMenuItemDto } from './create-menu-item.dto';

// Same idea as UpdateCategoryDto: all fields become optional, but any
// field that IS provided is still validated with the same rules
// (e.g. a supplied price must still be positive).
export class UpdateMenuItemDto extends PartialType(CreateMenuItemDto) {}
