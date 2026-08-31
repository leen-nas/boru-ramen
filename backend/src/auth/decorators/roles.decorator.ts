import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/entities/user.entity';

export const ROLES_KEY = 'roles';

/**
 * Marks a route as requiring one of the given roles, e.g.:
 *   @Roles(UserRole.ADMIN)
 * Read by RolesGuard. Has no effect unless RolesGuard is also applied
 * (and JwtAuthGuard ran first to populate `request.user`).
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
