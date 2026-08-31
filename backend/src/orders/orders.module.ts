import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { MenuItem } from '../menu/entities/menu-item.entity';
import { UsersModule } from '../users/users.module';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';

@Module({
  imports: [
    // MenuItem is registered here too (alongside MenuModule's own
    // registration) so OrdersService can read current prices/availability
    // directly — TypeORM is fine with the same entity's repository being
    // injected into more than one module.
    TypeOrmModule.forFeature([Order, OrderItem, MenuItem]),
    // For resolving a contact phone / delivery address at order time.
    UsersModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
