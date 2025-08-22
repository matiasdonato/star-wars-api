import { ExecutionContext } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

describe('JwtAuthGuard', () => {
  let jwtAuthGuard: JwtAuthGuard;

  beforeEach(() => {
    jwtAuthGuard = new JwtAuthGuard();
  });

  it('should be defined', () => {
    expect(jwtAuthGuard).toBeDefined();
  });

  describe('canActivate', () => {
    it('should call super.canActivate', () => {
      const context = {} as ExecutionContext;

      const AuthGuardClass = AuthGuard('jwt');
      const authGuardInstance = new AuthGuardClass();

      const canActivateSpy = jest
        .spyOn(Object.getPrototypeOf(authGuardInstance), 'canActivate')
        .mockReturnValue(true);

      const result = jwtAuthGuard.canActivate(context);

      expect(canActivateSpy).toHaveBeenCalledWith(context);
      expect(result).toBe(true);
    });
  });

  describe('handleRequest', () => {
    it('should return user if no error and user is present', () => {
      const user = { id: 1, username: 'testuser' };
      const result = jwtAuthGuard.handleRequest(null, user, null);

      expect(result).toBe(user);
    });

    it('should throw UnauthorizedException if error is present', () => {
      const error = new Error('Test error');

      expect(() => jwtAuthGuard.handleRequest(error, null, null)).toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException if no user is present', () => {
      expect(() => jwtAuthGuard.handleRequest(null, null, null)).toThrow(
        UnauthorizedException,
      );
    });

    it('should log the error message if error is present', () => {
      const error = new Error('Test error');
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        jwtAuthGuard.handleRequest(error, null, null);
      } catch {
        // Intentionally left empty
      }

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error de autenticación:',
        'Test error',
      );
    });

    it('should log the info message if no user is present', () => {
      const info = { message: 'Token missing' };
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      try {
        jwtAuthGuard.handleRequest(null, null, info);
      } catch {
        // Intentionally left empty
      }

      expect(consoleSpy).toHaveBeenCalledWith(
        'Error de autenticación:',
        'Token missing',
      );
    });
  });
});
