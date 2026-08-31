import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { MenuItem } from '../../menu/entities/menu-item.entity';
import { DecimalColumnTransformer } from '../../menu/utils/decimal.transformer';

/**
 * One line of an order (e.g. "2x Spicy Miso Ramen"). Split out from Order
 * itself so an order can hold multiple different dishes.
 */
@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order, (order) => order.items, {
    // Deleting an order takes its line items with it — they're meaningless
    // on their own.
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column({ type: 'int' })
  orderId: number;

  @ManyToOne(() => MenuItem, {
    // Historical orders should stay intact, so a menu item that's ever
    // been ordered can't be deleted out from under this row (see the
    // matching guard in MenuItemsService.remove).
    onDelete: 'RESTRICT',
    nullable: false,
  })
  @JoinColumn({ name: 'menuItemId' })
  menuItem: MenuItem;

  @Column({ type: 'int' })
  menuItemId: number;

  @Column({ type: 'int' })
  quantity: number;

  // Snapshot of MenuItem.price at the moment this order was placed, so a
  // later price change on the menu doesn't rewrite history for past orders.
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: new DecimalColumnTransformer(),
  })
  priceAtOrder: number;
}
