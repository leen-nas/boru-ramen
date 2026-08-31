import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Order, OrderType } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { MenuItem } from '../menu/entities/menu-item.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { AddressesService } from '../users/addresses.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

// Relations every "get an order" query needs to return something useful
// (the dishes ordered, and their name/price rather than just an id).
const ORDER_RELATIONS = ['items', 'items.menuItem'];

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(MenuItem)
    private readonly menuItemRepository: Repository<MenuItem>,
    private readonly usersService: UsersService,
    private readonly addressesService: AddressesService,
  ) {}

  async create(userId: number, dto: CreateOrderDto): Promise<Order> {
    // One query for every menu item referenced, rather than one query per
    // line item.
    const menuItemIds = dto.items.map((item) => item.menuItemId);
    const menuItems = await this.menuItemRepository.findBy({
      id: In(menuItemIds),
    });
    const menuItemsById = new Map(menuItems.map((item) => [item.id, item]));

    let total = 0;
    const orderItems = dto.items.map((itemDto) => {
      const menuItem = menuItemsById.get(itemDto.menuItemId);
      if (!menuItem) {
        throw new NotFoundException(
          `Menu item with id ${itemDto.menuItemId} was not found`,
        );
      }
      if (!menuItem.available) {
        throw new BadRequestException(
          `"${menuItem.name}" is currently unavailable`,
        );
      }

      // The whole point: price comes from the menu item we just loaded
      // from the DB, never from the request body.
      total += menuItem.price * itemDto.quantity;

      const orderItem = new OrderItem();
      orderItem.menuItem = menuItem;
      orderItem.quantity = itemDto.quantity;
      orderItem.priceAtOrder = menuItem.price;
      return orderItem;
    });

    const contactPhone = await this.resolveContactPhone(
      userId,
      dto.contactPhone,
    );
    const deliveryAddress = await this.resolveDeliveryAddress(userId, dto);

    const order = this.orderRepository.create({
      userId,
      orderType: dto.orderType,
      tableNumber: dto.tableNumber ?? null,
      contactPhone,
      deliveryAddress,
      // Round to avoid binary floating-point noise (e.g. 10.10 + 10.20
      // landing on 20.299999999999997) before it hits a DECIMAL column.
      total: Math.round(total * 100) / 100,
      items: orderItems,
    });

    return this.orderRepository.save(order);
  }

  findAll(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: ['user', ...ORDER_RELATIONS],
      order: { createdAt: 'DESC' },
    });
  }

  findMine(userId: number): Promise<Order[]> {
    return this.orderRepository.find({
      where: { userId },
      relations: ORDER_RELATIONS,
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number, requestingUser: User): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['user', ...ORDER_RELATIONS],
    });
    if (!order) {
      throw new NotFoundException(`Order with id ${id} was not found`);
    }

    const isOwner = order.userId === requestingUser.id;
    const isStaffOrAdmin = requestingUser.role !== UserRole.CUSTOMER;
    if (!isOwner && !isStaffOrAdmin) {
      throw new ForbiddenException('You can only view your own orders');
    }

    return order;
  }

  async updateStatus(id: number, dto: UpdateOrderStatusDto): Promise<Order> {
    // Controller-level guards already restrict this to staff/admin, so no
    // ownership check is needed here — anyone allowed to call it is
    // allowed to update any order.
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException(`Order with id ${id} was not found`);
    }
    order.status = dto.status;
    return this.orderRepository.save(order);
  }

  /**
   * Every order needs a phone number so the kitchen/rider can actually
   * reach the customer. Prefers whatever's already saved on the profile;
   * falls back to one supplied on this request, and — as a courtesy —
   * saves that back to the profile so it's there next time.
   */
  private async resolveContactPhone(
    userId: number,
    suppliedPhone: string | undefined,
  ): Promise<string> {
    const user = await this.usersService.findById(userId);
    if (user?.phone) {
      return user.phone;
    }
    if (!suppliedPhone) {
      throw new BadRequestException(
        'A contact phone number is required. Add one to your profile or include contactPhone with this order.',
      );
    }
    await this.usersService.updateProfile(userId, { phone: suppliedPhone });
    return suppliedPhone;
  }

  private async resolveDeliveryAddress(
    userId: number,
    dto: CreateOrderDto,
  ): Promise<string | null> {
    if (dto.orderType !== OrderType.DELIVERY) {
      return null;
    }
    // DTO validation already requires addressId when orderType is
    // delivery, but the field is still optional on the TS type — this
    // satisfies the compiler as well as guards against a stale client.
    if (!dto.addressId) {
      throw new BadRequestException(
        'addressId is required for delivery orders',
      );
    }
    const address = await this.addressesService.findOwned(
      userId,
      dto.addressId,
    );
    return AddressesService.formatOneLine(address);
  }
}
