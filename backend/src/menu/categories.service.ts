import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { applyDefined } from '../common/utils/apply-defined';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(dto: CreateCategoryDto): Promise<Category> {
    await this.assertNameIsAvailable(dto.name);
    const category = this.categoryRepository.create(dto);
    return this.categoryRepository.save(category);
  }

  findAll(): Promise<Category[]> {
    return this.categoryRepository.find({ order: { displayOrder: 'ASC' } });
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException(`Category with id ${id} was not found`);
    }
    return category;
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    if (dto.name && dto.name !== category.name) {
      await this.assertNameIsAvailable(dto.name, id);
    }
    applyDefined(category, dto);
    return this.categoryRepository.save(category);
  }

  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);

    // Guard against orphaning menu items: rather than letting the DB's
    // RESTRICT constraint bubble up as an opaque 500, we check first and
    // return a clear, actionable 409.
    const menuItemCount = await this.categoryRepository
      .createQueryBuilder('category')
      .relation(Category, 'menuItems')
      .of(category)
      .loadMany()
      .then((items) => items.length);

    if (menuItemCount > 0) {
      throw new ConflictException(
        `Cannot delete category "${category.name}": it still has ${menuItemCount} menu item(s) assigned to it. Reassign or delete those items first.`,
      );
    }

    await this.categoryRepository.remove(category);
  }

  /** Case-insensitive duplicate check, independent of DB collation. */
  private async assertNameIsAvailable(
    name: string,
    excludeId?: number,
  ): Promise<void> {
    const query = this.categoryRepository
      .createQueryBuilder('category')
      .where('LOWER(category.name) = LOWER(:name)', { name });
    if (excludeId) {
      query.andWhere('category.id != :excludeId', { excludeId });
    }
    const existing = await query.getOne();
    if (existing) {
      throw new BadRequestException(`Category "${name}" already exists`);
    }
  }
}
