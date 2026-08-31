import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';

/**
 * A saved delivery address. Modeled after how addresses actually work in
 * Lebanon rather than a generic single "address line" — street naming is
 * inconsistent, so building name/floor and a landmark do more real work
 * than a house number would.
 */
@Entity('addresses')
export class Address {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, {
    nullable: false,
    // Unlike Order/Reservation (kept RESTRICT to preserve history),
    // addresses are pure user-owned data with no audit value once the
    // account is gone, so they can just go with it.
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'int' })
  userId: number;

  // e.g. "Home", "Work" — how the customer picks it out at checkout.
  @Column({ type: 'varchar', length: 50 })
  label: string;

  // e.g. "Achrafieh, Beirut" or "Saida, Al-Wusta"
  @Column({ type: 'varchar', length: 100 })
  area: string;

  @Column({ type: 'varchar', length: 150 })
  street: string;

  @Column({ type: 'varchar', length: 100 })
  building: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  floor: string | null;

  // Lebanese addresses lean heavily on landmarks ("next to Spinneys")
  // since street numbering is often informal — worth a first-class field
  // rather than burying it in a generic notes column.
  @Column({ type: 'varchar', length: 150, nullable: true })
  landmark: string | null;

  @Column({ type: 'boolean', default: false })
  isDefault: boolean;
}
