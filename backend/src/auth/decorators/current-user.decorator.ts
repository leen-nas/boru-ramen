import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { User } from '../../users/entities/user.entity';

/**
 * Pulls the logged-in user off the request (put there by JwtStrategy /
 * JwtAuthGuard) so handlers can just write `@CurrentUser() user: User`
 * instead of `@Req() req` + manually reaching into `req.user`.
 * Only meaningful behind JwtAuthGuard — used unprotected, `user` is undefined.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): User => {
    const request = ctx.switchToHttp().getRequest<Request & { user: User }>();
    return request.user;
  },
);
