import { PartialType } from '@nestjs/swagger';
import { CreateCategoryDto } from './create-category.dto';

// PartialType makes every field optional while re-using the same
// validation rules and Swagger metadata as CreateCategoryDto — so PATCH
// callers can send just the fields they want to change.
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
