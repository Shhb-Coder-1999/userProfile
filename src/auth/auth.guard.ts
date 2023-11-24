import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
  Redirect,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { jwtConstants } from './constants';
import { Request, response } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const token = this.extractTokenFromHeader(request);
    if (token) {
      try {
        await this.jwtService.verifyAsync(token, {
          secret: jwtConstants.secret,
        });
      } catch {
        return true;
      }

      response.status(HttpStatus.MOVED_PERMANENTLY);
      response.redirect('');
      return false;
    }
    return true;
  }
  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
