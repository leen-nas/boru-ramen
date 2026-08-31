import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { MenuItem } from './menu-item.entity';

/**
 * A menu category, e.g. "Noodles", "Sushi & Dumplings", "Burgers".
 * Categories are the "one" side of a one-to-many relationship with
 * MenuItem — this is what keeps the schema normalized instead of
 * repeating category info on every menu item row.
 */
@Entity('categories')
@Unique(['name']) // enforced at the DB level; service layer also checks
// this pre-emptively so we can return a clean 400 instead of a raw
// DB constraint error.
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  // Controls the order categories are displayed in on the menu (ascending).
  // Defaults to 0 so new categories appear first unless explicitly ordered.
  @Column({ type: 'int', default: 0 })
  displayOrder: number;

  // Inverse side of the relation. `lazy` false + not `eager` on purpose:
  // loading every menu item whenever a category is fetched would be
  // wasteful for endpoints that only need category metadata. Items are
  // fetched explicitly (see MenuItemsService) instead.
  @OneToMany(() => MenuItem, (menuItem) => menuItem.category)
  menuItems: MenuItem[];
}
