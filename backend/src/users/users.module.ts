import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Address } from './entities/address.entity';
import { UsersService } from './users.service';
import { AddressesService } from './addresses.service';
import { UsersController } from './users.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User, Address])],
  controllers: [UsersController],
  providers: [UsersService, AddressesService],
  // Exported so AuthModule can look up/create users during
  // registration and login, and so OrdersModule can resolve a contact
  // phone / delivery address when placing an order.
  exports: [UsersService, AddressesService],
})
export class UsersModule {}
