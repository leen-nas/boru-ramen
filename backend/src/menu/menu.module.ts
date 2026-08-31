import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { MenuItem } from './entities/menu-item.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { CategoriesService } from './categories.service';
import { MenuItemsService } from './menu-items.service';
import { CategoriesController } from './categories.controller';
import { MenuItemsController } from './menu-items.controller';

// Bundles both entities and both resources (categories + menu items) into
// one feature module since they're a single normalized aggregate — a menu
// item is meaningless without a category. If this grows (e.g. separate
// auth/ownership rules per resource), split into CategoriesModule and
// MenuItemsModule with CategoriesModule exporting CategoriesService.
@Module({
  // OrderItem is registered here too (read-only use — see
  // MenuItemsService.remove) even though it "belongs" to OrdersModule;
  // TypeORM is fine with the same entity's repository being injected into
  // more than one module.
  imports: [TypeOrmModule.forFeature([Category, MenuItem, OrderItem])],
  controllers: [CategoriesController, MenuItemsController],
  providers: [CategoriesService, MenuItemsService],
  exports: [CategoriesService, MenuItemsService],
})
export class MenuModule {}
