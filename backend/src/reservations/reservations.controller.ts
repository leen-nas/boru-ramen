import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationStatusDto } from './dto/update-reservation-status.dto';
import { AssignTableDto } from './dto/assign-table.dto';
import { QueryReservationDto } from './dto/query-reservation.dto';
import { Reservation } from './entities/reservation.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserRole } from '../users/entities/user.entity';

// Every route needs at least a logged-in user, so JwtAuthGuard is applied
// once at the controller level (same pattern as OrdersController). Routes
// that also need a specific role add RolesGuard + @Roles() individually.
@ApiTags('reservations')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  @Post()
  @ApiOperation({ summary: 'Book a reservation for your own account' })
  @ApiResponse({ status: 201, type: Reservation })
  @ApiResponse({
    status: 400,
    description: 'Invalid date/time/partySize, or the date is in the past',
  })
  create(
    @CurrentUser() user: User,
    @Body() dto: CreateReservationDto,
  ): Promise<Reservation> {
    return this.reservationsService.create(user.id, dto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.STAFF, UserRole.ADMIN)
  @ApiOperation({
    summary:
      'List all reservations, optionally filtered by ?date= (staff/admin only)',
  })
  @ApiResponse({ status: 200, type: [Reservation] })
  @ApiResponse({ status: 403, description: 'Logged in but not staff/admin' })
  findAll(@Query() query: QueryReservationDto): Promise<Reservation[]> {
    return this.reservationsService.findAll(query.date);
  }

  // Declared before ':id' so "mine" isn't swallowed as an :id param.
  @Get('mine')
  @ApiOperation({ summary: "List the current user's own reservations" })
  @ApiResponse({ status: 200, type: [Reservation] })
  findMine(@CurrentUser() user: User): Promise<Reservation[]> {
    return this.reservationsService.findMine(user.id);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a single reservation (its owner, or staff/admin)',
  })
  @ApiResponse({ status: 200, type: Reservation })
  @ApiResponse({
    status: 403,
    description: "Not your reservation, and you're not staff/admin",
  })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<Reservation> {
    return this.reservationsService.findOne(id, user);
  }

  // No @Roles() here on purpose — staff/admin can set any status, but a
  // customer may also call this to cancel their own pending reservation.
  // ReservationsService.updateStatus enforces exactly what each is allowed.
  @Put(':id/status')
  @ApiOperation({
    summary:
      "Update status. Staff/admin can set any status; the reservation's owner may only cancel their own pending reservation",
  })
  @ApiResponse({ status: 200, type: Reservation })
  @ApiResponse({ status: 403, description: 'Not allowed to make this change' })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReservationStatusDto,
    @CurrentUser() user: User,
  ): Promise<Reservation> {
    return this.reservationsService.updateStatus(id, dto, user);
  }

  @Put(':id/table')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STAFF, UserRole.ADMIN)
  @ApiOperation({ summary: 'Assign a table number (staff/admin only)' })
  @ApiResponse({ status: 200, type: Reservation })
  @ApiResponse({ status: 403, description: 'Logged in but not staff/admin' })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  assignTable(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignTableDto,
  ): Promise<Reservation> {
    return this.reservationsService.assignTable(id, dto);
  }
}
