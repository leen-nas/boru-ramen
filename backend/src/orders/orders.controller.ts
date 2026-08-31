import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { Order } from './entities/order.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserRole } from '../users/entities/user.entity';

// Every route here needs at least a logged-in user, so JwtAuthGuard is
// applied once at the controller level instead of on each handler. Routes
// that also need a specific role additionally list RolesGuard + @Roles().
@ApiTags('orders')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Place an order for your own account' })
  @ApiResponse({ status: 201, type: Order })
  @ApiResponse({
    status: 400,
    description:
      'Empty item list, missing tableNumber for dine_in, or an item is unavailable',
  })
  @ApiResponse({ status: 401, description: 'Missing or invalid token' })
  @ApiResponse({
    status: 404,
    description: 'One of the menu items does not exist',
  })
  create(
    @CurrentUser() user: User,
    @Body() dto: CreateOrderDto,
  ): Promise<Order> {
    // The order is always placed as the authenticated user — never a
    // userId taken from the request body — so nobody can order "as"
    // someone else.
    return this.ordersService.create(user.id, dto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.STAFF, UserRole.ADMIN)
  @ApiOperation({ summary: 'List every order (staff/admin only)' })
  @ApiResponse({ status: 200, type: [Order] })
  @ApiResponse({ status: 403, description: 'Logged in but not staff/admin' })
  findAll(): Promise<Order[]> {
    return this.ordersService.findAll();
  }

  // Declared before ':id' so "mine" isn't swallowed as an :id param.
  @Get('mine')
  @ApiOperation({ summary: "List the current user's own order history" })
  @ApiResponse({ status: 200, type: [Order] })
  findMine(@CurrentUser() user: User): Promise<Order[]> {
    return this.ordersService.findMine(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single order (its owner, or staff/admin)' })
  @ApiResponse({ status: 200, type: Order })
  @ApiResponse({
    status: 403,
    description: "Not your order, and you're not staff/admin",
  })
  @ApiResponse({ status: 404, description: 'Order not found' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<Order> {
    return this.ordersService.findOne(id, user);
  }

  @Put(':id/status')
  @UseGuards(RolesGuard)
  @Roles(UserRole.STAFF, UserRole.ADMIN)
  @ApiOperation({ summary: "Update an order's status (staff/admin only)" })
  @ApiResponse({ status: 200, type: Order })
  @ApiResponse({ status: 403, description: 'Logged in but not staff/admin' })
  @ApiResponse({ status: 404, description: 'Order not found' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateOrderStatusDto,
  ): Promise<Order> {
    return this.ordersService.updateStatus(id, dto);
  }
}
