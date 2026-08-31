import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service';
import { User } from '../../users/entities/user.entity';

interface JwtPayload {
  sub: number; // user id
  email: string;
}

/**
 * Runs automatically whenever JwtAuthGuard protects a route. Passport
 * extracts the `Authorization: Bearer <token>` header, verifies the
 * signature/expiry against JWT_SECRET, then hands the decoded payload to
 * `validate()` below. Whatever `validate()` returns becomes `request.user`.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      // Covers a deleted user still holding an old, otherwise-valid token.
      throw new UnauthorizedException('User no longer exists');
    }
    return user;
  }
}
