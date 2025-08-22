import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AuthGuard } from '@nestjs/passport';

describe('RolesGuard', () => {
  let rolesGuard: RolesGuard;
  let reflector: Reflector;
  let jwtAuthGuard: JwtAuthGuard;

  beforeEach(() => {
    reflector = new Reflector();
    rolesGuard = new RolesGuard(reflector);
    jwtAuthGuard = new JwtAuthGuard();
  });

  it('should be defined', () => {
    expect(rolesGuard).toBeDefined();
  });

  it('should allow access if no roles are specified', async () => {
    const context = {
      switchToHttp: jest.fn().mockReturnThis(),
      getRequest: jest.fn().mockReturnValue({ user: { role: 'common' } }),
      getResponse: jest.fn(),
      getHandler: jest.fn(),
    } as unknown as ExecutionContext;

    const AuthGuardClass = AuthGuard('jwt');
    const authGuardInstance = new AuthGuardClass();

    jest.spyOn(reflector, 'get').mockReturnValue(undefined);
    const canActivateSpy = jest
      .spyOn(Object.getPrototypeOf(authGuardInstance), 'canActivate')
      .mockReturnValue(true);

    const result = await rolesGuard.canActivate(context);
    expect(canActivateSpy).toHaveBeenCalledWith(context);
    expect(result).toBe(true);
  });

  it('should allow access if user has required role', async () => {
    const context = {
      switchToHttp: jest.fn().mockReturnThis(),
      getRequest: jest.fn().mockReturnValue({ user: { role: 'admin' } }),
      getHandler: jest.fn(),
    } as unknown as ExecutionContext;

    jest.spyOn(reflector, 'get').mockReturnValue(['admin']);
    jest.spyOn(jwtAuthGuard, 'canActivate').mockResolvedValue(true);

    const result = await rolesGuard.canActivate(context);
    expect(result).toBe(true);
  });

  it('should deny access if user does not have required role', async () => {
    const context = {
      switchToHttp: jest.fn().mockReturnThis(),
      getRequest: jest.fn().mockReturnValue({ user: { role: 'common' } }),
      getHandler: jest.fn(),
    } as unknown as ExecutionContext;

    jest.spyOn(reflector, 'get').mockReturnValue(['admin']);
    jest.spyOn(jwtAuthGuard, 'canActivate').mockResolvedValue(true);

    await expect(rolesGuard.canActivate(context)).rejects.toThrow(
      ForbiddenException,
    );
  });
});
