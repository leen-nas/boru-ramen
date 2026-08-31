import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { DecimalColumnTransformer } from '../utils/decimal.transformer';

/**
 * A single dish on the menu (e.g. "Spicy Miso Ramen"). Belongs to exactly
 * one Category — that's the many-to-one side of the relation.
 */
@Entity('menu_items')
export class MenuItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  // DECIMAL (not FLOAT/DOUBLE) so prices never suffer floating-point
  // rounding errors. The transformer hands back a JS `number` so callers
  // don't have to parse strings themselves (see decimal.transformer.ts).
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: new DecimalColumnTransformer(),
  })
  price: number;

  // URL to a hosted image; nullable since not every dish has a photo yet.
  @Column({ type: 'varchar', length: 500, nullable: true })
  image: string | null;

  @Column({ type: 'boolean', default: true })
  available: boolean;

  // MySQL has no native array type, so tags are stored as JSON
  // (e.g. ["spicy", "vegan"]). TypeORM (de)serializes JSON columns
  // to/from JS values automatically.
  @Column({ type: 'json' })
  tags: string[] = [];

  // 0 = not spicy, 1 = mild, 2 = medium, 3 = hot. A plain int (not an
  // enum) since the menu card just needs to render "N chili icons" —
  // there's no other behavior that branches on the exact level.
  @Column({ type: 'tinyint', default: 0 })
  spiceLevel: number;

  // Nullable: not every category (drinks, packaged sides) meaningfully
  // has a "prep time" worth displaying.
  @Column({ type: 'int', nullable: true })
  prepTimeMinutes: number | null;

  // Freeform admin-set label ("Best Seller", "Chef's Pick", "New") shown
  // as its own line in the card hierarchy — deliberately separate from
  // `tags` (which are dietary/ingredient facts like "vegan" or "spicy",
  // not promotional copy) so the two never get mixed up.
  @Column({ type: 'varchar', length: 40, nullable: true })
  badge: string | null;

  @ManyToOne(() => Category, (category) => category.menuItems, {
    // A menu item must always belong to a category, and deleting a
    // category is blocked in the service layer while items reference it
    // (see CategoriesService.remove) — RESTRICT mirrors that intent at
    // the DB level as a safety net.
    onDelete: 'RESTRICT',
    nullable: false,
  })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  // Exposes the FK directly (read-only convenience) so API consumers/DTOs
  // can reference `categoryId` without needing the full nested object.
  @Column({ type: 'int' })
  categoryId: number;
}
