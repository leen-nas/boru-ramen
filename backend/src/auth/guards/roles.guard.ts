import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { User, UserRole } from '../../users/entities/user.entity';

/**
 * Reads the roles set by @Roles() on the route handler (or its
 * controller) and checks them against `request.user.role`. Must run
 * AFTER JwtAuthGuard, e.g. @UseGuards(JwtAuthGuard, RolesGuard), since it
 * relies on JwtAuthGuard having already populated `request.user`.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // No @Roles() on this route -> nothing to restrict, let it through.
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: User }>();
    return !!request.user && requiredRoles.includes(request.user.role);
  }
}
