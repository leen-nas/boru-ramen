import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { OrderItem } from './order-item.entity';
import { DecimalColumnTransformer } from '../../menu/utils/decimal.transformer';

export enum OrderType {
  DINE_IN = 'dine_in',
  PICKUP = 'pickup',
  DELIVERY = 'delivery',
}

export enum OrderStatus {
  PENDING = 'pending',
  PREPARING = 'preparing',
  READY = 'ready',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  // Required for now (every order belongs to a logged-in user). Nullable
  // guest checkout is a plausible future feature, but it's out of scope
  // until there's an actual guest-ordering flow to design around.
  @ManyToOne(() => User, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'int' })
  userId: number;

  @Column({ type: 'enum', enum: OrderType })
  orderType: OrderType;

  // Only meaningful for dine_in orders; enforced as required in that case
  // by CreateOrderDto, not here — the column itself just needs to allow
  // null for pickup/delivery orders.
  @Column({ type: 'int', nullable: true })
  tableNumber: number | null;

  // Snapshotted at order time (from the user's profile or supplied at
  // checkout) rather than joined live from the user — same reasoning as
  // priceAtOrder on OrderItem: if the customer changes their saved phone
  // number later, past orders shouldn't silently change with it.
  @Column({ type: 'varchar', length: 30 })
  contactPhone: string;

  // Only set for delivery orders. Stored as a formatted snapshot string
  // (see AddressesService.formatOneLine) rather than a live FK to
  // Address, since a saved address can be edited or deleted after the
  // order is placed — the order should keep showing where it was actually
  // sent.
  @Column({ type: 'varchar', length: 300, nullable: true })
  deliveryAddress: string | null;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.PENDING })
  status: OrderStatus;

  // Computed server-side from real menu prices at order time — see
  // OrdersService.create. Never trust a total sent by the client.
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: new DecimalColumnTransformer(),
  })
  total: number;

  @CreateDateColumn()
  createdAt: Date;

  // `cascade: true` lets `orderRepository.save(order)` insert the order
  // AND its line items in one call/transaction, instead of saving items
  // separately after the order gets an id.
  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];
}
