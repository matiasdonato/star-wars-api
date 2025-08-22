import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  /**
   * Manejo de errores personalizados en caso de que el token no sea válido
   */
  handleRequest(err, user, info) {
    if (err || !user) {
      console.error('Error de autenticación:', info?.message || err?.message);
      throw new UnauthorizedException(
        info?.message || 'No autorizado, token inválido o ausente',
      );
    }
    return user;
  }
}
