import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    // registerAsync + ConfigService so the secret/expiry come from .env
    // rather than being hardcoded (same pattern as TypeOrmModule.forRootAsync
    // in app.module.ts).
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        // getOrThrow fails fast at startup with a clear message if
        // JWT_SECRET is missing from .env, instead of silently signing
        // tokens with `undefined`.
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          // Expressed in seconds (a plain number) rather than a "1d"-style
          // string — the string form has a fussy TS type that only
          // accepts exact literals, which doesn't play nicely with a
          // value read from .env.
          expiresIn: Number(
            config.get<string>('JWT_EXPIRES_IN_SECONDS', '86400'),
          ),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}
