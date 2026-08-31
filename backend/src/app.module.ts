import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MenuModule } from './menu/menu.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { OrdersModule } from './orders/orders.module';
import { ReservationsModule } from './reservations/reservations.module';
import { getTypeOrmConfig } from './config/typeorm.config';

@Module({
  imports: [
    // isGlobal so ConfigService is injectable anywhere (e.g. typeorm.config.ts)
    // without re-importing ConfigModule in every feature module.
    ConfigModule.forRoot({ isGlobal: true }),
    // forRootAsync + ConfigService (rather than reading process.env
    // directly) keeps DB config centrally testable/mockable.
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: getTypeOrmConfig,
    }),
    MenuModule,
    UsersModule,
    AuthModule,
    OrdersModule,
    ReservationsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
