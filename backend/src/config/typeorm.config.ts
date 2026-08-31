import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Category } from '../menu/entities/category.entity';
import { MenuItem } from '../menu/entities/menu-item.entity';
import { User } from '../users/entities/user.entity';
import { Address } from '../users/entities/address.entity';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Reservation } from '../reservations/entities/reservation.entity';

/**
 * Builds the TypeORM connection options from environment variables.
 * Kept as a factory (rather than inline in AppModule) so it can be unit
 * tested and reused if we ever need a CLI DataSource for migrations.
 */
export function getTypeOrmConfig(config: ConfigService): TypeOrmModuleOptions {
  return {
    type: 'mysql',
    host: config.get<string>('DB_HOST'),
    port: config.get<number>('DB_PORT', 3306),
    username: config.get<string>('DB_USERNAME'),
    password: config.get<string>('DB_PASSWORD'),
    database: config.get<string>('DB_DATABASE'),
    entities: [
      Category,
      MenuItem,
      User,
      Address,
      Order,
      OrderItem,
      Reservation,
    ],
    // `synchronize` auto-creates/updates tables from entity metadata. It's
    // convenient in development but unsafe for production (it can silently
    // drop/alter columns), so it's driven by an env flag and defaults to
    // off unless NODE_ENV is explicitly not "production". Real production
    // deployments should switch to TypeORM migrations instead.
    synchronize: config.get<string>('NODE_ENV', 'development') !== 'production',
    logging: config.get<string>('NODE_ENV', 'development') !== 'production',
  };
}
