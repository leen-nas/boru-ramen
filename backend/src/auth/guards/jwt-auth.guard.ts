import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Thin wrapper around Passport's AuthGuard('jwt') so routes can just say
// @UseGuards(JwtAuthGuard) instead of the string literal everywhere.
// Rejects with 401 if the token is missing, invalid, or expired.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
