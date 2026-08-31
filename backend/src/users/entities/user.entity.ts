import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// customer: default for anyone who registers. staff/admin are assigned
// manually (e.g. directly in the DB) for now — there's no self-service
// "become an admin" endpoint.
export enum UserRole {
  CUSTOMER = 'customer',
  STAFF = 'staff',
  ADMIN = 'admin',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  // `select: false` means a plain `find()`/`findOne()` never brings the
  // hash back, even by accident — you have to explicitly ask for it (see
  // UsersService.findByEmailWithPassword), which is exactly what login
  // needs to do and nothing else should.
  @Column({ type: 'varchar', length: 255, select: false })
  password: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.CUSTOMER })
  role: UserRole;

  // Nullable at the DB level (existing accounts predate this column, and
  // registration still doesn't demand it up front) but effectively
  // required in practice: OrdersService refuses to place an order without
  // a contact phone, either from here or supplied at checkout — see
  // OrdersService.resolveContactPhone.
  @Column({ type: 'varchar', length: 30, nullable: true })
  phone: string | null;
}
