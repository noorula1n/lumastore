import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AppRequest } from '../common/app-request';
import { IS_PUBLIC_KEY } from '../common/roles.decorator';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly users: UsersService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<AppRequest>();
    const header = req.headers.authorization;
    if (!header) throw new UnauthorizedException('Missing authorization header');
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Authorization header must be: Bearer <token>');
    }

    let payload: { sub: number };
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch (e: any) {
      throw new UnauthorizedException(
        e?.name === 'TokenExpiredError' ? 'Token has expired' : 'Invalid token',
      );
    }

    const user = await this.users.findById(payload.sub);
    if (!user) throw new UnauthorizedException('User no longer exists');
    req.user = { id: user.id, role: user.role, email: user.email };
    return true;
  }
}
