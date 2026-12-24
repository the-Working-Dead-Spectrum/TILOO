import {
  Injectable,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Rfc9457Exception } from '../../../presentation/exceptions/rfc9457.exception.js';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt-access') {
  handleRequest(err: unknown, user: any, _info: unknown): any {
    if (err || !user) {
      throw new Rfc9457Exception({
        type: 'https://api.tiloo.app/errors/token-expired',
        title: 'Unauthorized',
        status: 401,
        detail: 'Access token expired or revoked.',
        code: 'TOKEN_EXPIRED',
      });
    }
    return user;
  }
}
