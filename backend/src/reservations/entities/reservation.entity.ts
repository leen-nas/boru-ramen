import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { DateStringTransformer } from '../utils/date-string.transformer';

export enum ReservationStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

@Entity('reservations')
export class Reservation {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'int' })
  userId: number;

  // Date only (no time-of-day) — see DateStringTransformer for why this
  // isn't just left as TypeORM's default Date hydration.
  @Column({ type: 'date', transformer: new DateStringTransformer() })
  date: string;

  // Stored as plain "HH:MM" (e.g. "19:30") rather than TypeORM's `time`
  // type — simpler to validate and display, and this app never needs to
  // do DB-level time arithmetic on it.
  @Column({ type: 'varchar', length: 5 })
  time: string;

  @Column({ type: 'int' })
  partySize: number;

  // Staff assigns this after the booking is made — never set by the
  // customer, so it starts out null.
  @Column({ type: 'int', nullable: true })
  tableNumber: number | null;

  @Column({
    type: 'enum',
    enum: ReservationStatus,
    default: ReservationStatus.PENDING,
  })
  status: ReservationStatus;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
