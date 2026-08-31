import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reservation, ReservationStatus } from './entities/reservation.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationStatusDto } from './dto/update-reservation-status.dto';
import { AssignTableDto } from './dto/assign-table.dto';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,
  ) {}

  async create(
    userId: number,
    dto: CreateReservationDto,
  ): Promise<Reservation> {
    this.assertDateNotInPast(dto.date);

    const reservation = this.reservationRepository.create({
      userId,
      date: dto.date,
      time: dto.time,
      partySize: dto.partySize,
      notes: dto.notes ?? null,
    });
    return this.reservationRepository.save(reservation);
  }

  findAll(date?: string): Promise<Reservation[]> {
    return this.reservationRepository.find({
      where: date ? { date } : {},
      relations: ['user'],
      order: { date: 'ASC', time: 'ASC' },
    });
  }

  findMine(userId: number): Promise<Reservation[]> {
    return this.reservationRepository.find({
      where: { userId },
      order: { date: 'ASC', time: 'ASC' },
    });
  }

  async findOne(id: number, requestingUser: User): Promise<Reservation> {
    const reservation = await this.reservationRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!reservation) {
      throw new NotFoundException(`Reservation with id ${id} was not found`);
    }

    const isOwner = reservation.userId === requestingUser.id;
    const isStaffOrAdmin = requestingUser.role !== UserRole.CUSTOMER;
    if (!isOwner && !isStaffOrAdmin) {
      throw new ForbiddenException('You can only view your own reservations');
    }

    return reservation;
  }

  /**
   * Two very different callers share this one route: staff/admin managing
   * the whole restaurant's bookings, and a customer cancelling their own.
   * Branching here (rather than splitting into two service methods) keeps
   * both permission rules next to each other and easy to compare.
   */
  async updateStatus(
    id: number,
    dto: UpdateReservationStatusDto,
    requestingUser: User,
  ): Promise<Reservation> {
    const reservation = await this.getOrThrow(id);
    const isStaffOrAdmin = requestingUser.role !== UserRole.CUSTOMER;

    if (isStaffOrAdmin) {
      reservation.status = dto.status;
      return this.reservationRepository.save(reservation);
    }

    // Not staff: allowed to cancel their OWN reservation, and only while
    // it's still pending — nothing else.
    if (reservation.userId !== requestingUser.id) {
      throw new ForbiddenException('You can only cancel your own reservations');
    }
    if (dto.status !== ReservationStatus.CANCELLED) {
      throw new ForbiddenException(
        'You can only cancel a reservation. Other status changes are staff-only',
      );
    }
    if (reservation.status !== ReservationStatus.PENDING) {
      throw new BadRequestException(
        `Cannot cancel a reservation that is already "${reservation.status}". Please contact the restaurant directly.`,
      );
    }

    reservation.status = ReservationStatus.CANCELLED;
    return this.reservationRepository.save(reservation);
  }

  async assignTable(id: number, dto: AssignTableDto): Promise<Reservation> {
    const reservation = await this.getOrThrow(id);
    reservation.tableNumber = dto.tableNumber;
    return this.reservationRepository.save(reservation);
  }

  private async getOrThrow(id: number): Promise<Reservation> {
    const reservation = await this.reservationRepository.findOne({
      where: { id },
    });
    if (!reservation) {
      throw new NotFoundException(`Reservation with id ${id} was not found`);
    }
    return reservation;
  }

  private assertDateNotInPast(date: string): void {
    // Plain string comparison works because 'YYYY-MM-DD' sorts the same
    // lexicographically as chronologically — no Date parsing needed.
    // Uses UTC "today" for consistency with how the date column itself
    // is stored (see DateStringTransformer); a proper multi-timezone
    // restaurant chain would need real timezone handling, but that's out
    // of scope here.
    const today = new Date().toISOString().slice(0, 10);
    if (date < today) {
      throw new BadRequestException('Reservation date cannot be in the past');
    }
  }
}
