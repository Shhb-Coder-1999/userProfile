import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { jwtConstants } from '../users/constants';
import { Request } from 'express';

@Injectable()
export class OwnerGuard implements CanActivate {
  constructor(private jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const token = this.extractTokenFromHeader(request);
    try {
      const sentPayload = { username: request?.params?.userId};
      const storedPayload = await this.jwt.decode(token);
      if (storedPayload?.username === sentPayload?.username) {
        return true;
      }

      if (storedPayload?.role === 'admin') {
        return true;
      }
      response.status(HttpStatus.UNAUTHORIZED);
      return false;
    } catch (error) {
      response.status(HttpStatus.MOVED_PERMANENTLY);
      response.redirect('');
      return false;
    }
  }
  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
