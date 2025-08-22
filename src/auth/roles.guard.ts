import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector, // Para acceder a la metadata del decorador
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Primero, ejecutamos el JwtAuthGuard
    const jwtGuard = new JwtAuthGuard();
    await jwtGuard.canActivate(context);

    // Recuperamos los roles requeridos de la metadata del decorador
    const requiredRoles = this.reflector.get<string[]>(
      ROLES_KEY,
      context.getHandler(),
    );

    // Si no se especificaron roles, no es necesario validar los roles
    if (!requiredRoles) {
      return true;
    }

    // Obtenemos el usuario de la solicitud
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // Verificamos si el usuario tiene el rol requerido
    if (requiredRoles.includes(user.role)) {
      return true; // El rol es válido
    }

    // Si el rol no es válido, lanzamos una excepción de acceso denegado
    throw new ForbiddenException('Access denied, role unauthorized');
  }
}
