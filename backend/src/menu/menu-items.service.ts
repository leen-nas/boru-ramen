import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MenuItem } from './entities/menu-item.entity';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { QueryMenuItemDto } from './dto/query-menu-item.dto';
import { PaginatedMenuItemsResponse } from './dto/paginated-menu-items.response';
import { CategoriesService } from './categories.service';
import { OrderItem } from '../orders/entities/order-item.entity';
import { applyDefined } from '../common/utils/apply-defined';

@Injectable()
export class MenuItemsService {
  constructor(
    @InjectRepository(MenuItem)
    private readonly menuItemRepository: Repository<MenuItem>,
    // Used only to check "has this item ever been ordered?" before a
    // delete — see remove() below.
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    // Reused to validate `categoryId` references a real category, so both
    // controllers agree on what "category exists" means.
    private readonly categoriesService: CategoriesService,
  ) {}

  async create(dto: CreateMenuItemDto): Promise<MenuItem> {
    const category = await this.categoriesService.findOne(dto.categoryId);
    const menuItem = this.menuItemRepository.create({ ...dto, category });
    return this.menuItemRepository.save(menuItem);
  }

  /**
   * Returns a page of menu items, optionally filtered by category.
   * An empty result set is a perfectly valid response (e.g. a brand-new
   * menu, or a category with nothing in it yet) — not an error.
   */
  async findAll(query: QueryMenuItemDto): Promise<PaginatedMenuItemsResponse> {
    const { category, page, limit } = query;

    const [data, total] = await this.menuItemRepository.findAndCount({
      where: category ? { categoryId: category } : {},
      relations: ['category'],
      order: { id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total, page, limit };
  }

  async findOne(id: number): Promise<MenuItem> {
    const menuItem = await this.menuItemRepository.findOne({
      where: { id },
      relations: ['category'],
    });
    if (!menuItem) {
      throw new NotFoundException(`Menu item with id ${id} was not found`);
    }
    return menuItem;
  }

  async update(id: number, dto: UpdateMenuItemDto): Promise<MenuItem> {
    const menuItem = await this.findOne(id);

    // Only re-validate/re-attach the category if the caller is actually
    // changing it — avoids an unnecessary lookup on every PUT.
    if (dto.categoryId && dto.categoryId !== menuItem.categoryId) {
      menuItem.category = await this.categoriesService.findOne(dto.categoryId);
    }

    applyDefined(menuItem, dto);
    return this.menuItemRepository.save(menuItem);
  }

  async remove(id: number): Promise<void> {
    const menuItem = await this.findOne(id);

    // Same idea as CategoriesService.remove: check first so this returns a
    // clean 409 instead of the raw FK constraint error the DB would throw
    // (the column is `onDelete: 'RESTRICT'` — see OrderItem entity).
    const orderCount = await this.orderItemRepository.count({
      where: { menuItemId: id },
    });
    if (orderCount > 0) {
      throw new ConflictException(
        `Cannot delete "${menuItem.name}": it appears in ${orderCount} existing order(s). Mark it unavailable instead.`,
      );
    }

    await this.menuItemRepository.remove(menuItem);
  }
}
