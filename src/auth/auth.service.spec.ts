import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { User } from '../users/user.model';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcryptjs';
import { HttpException, HttpStatus } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { getModelToken } from '@nestjs/sequelize';
import { JwtService } from '@nestjs/jwt';

jest.mock('bcryptjs');

describe('AuthService', () => {
  let authService: AuthService;
  let userModel: typeof User;
  let jwtService: JwtService;

  const registerDto: RegisterDto = {
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
  };

  const loginDto: LoginDto = {
    email: 'test@example.com',
    password: 'password123',
  };

  let existingUser: User;

  beforeEach(async () => {
    const sequelize = new Sequelize({
      dialect: 'sqlite',
      storage: ':memory:',
    });
    sequelize.addModels([User]);
    await sequelize.sync();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getModelToken(User),
          useValue: User,
        },
        JwtService,
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
    userModel = module.get<typeof User>(getModelToken(User));
    jwtService = module.get<JwtService>(JwtService);

    existingUser = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'hashedPassword',
      role: 'common',
      createdAt: '2025-01-25T00:00:15.000Z',
      updatedAt: '2025-01-25T00:00:15.000Z',
    } as User);
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const findOneSpy = jest.spyOn(userModel, 'findOne');
      findOneSpy.mockResolvedValueOnce(null);
      (bcrypt.hash as jest.Mock).mockResolvedValueOnce('hashedPassword');

      const result = await authService.register(registerDto);

      expect(result).toBe('testuser');
      expect(findOneSpy).toHaveBeenCalledTimes(2);
      expect(findOneSpy).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(findOneSpy).toHaveBeenCalledWith({
        where: { username: 'testuser' },
      });
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
    });

    it('should throw an exception if email is already registered', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValueOnce(existingUser);

      await expect(authService.register(registerDto)).rejects.toThrow(
        new HttpException(
          'Ya existe un usuario registrado con este email',
          HttpStatus.CONFLICT,
        ),
      );
    });

    it('should throw an exception if username is already registered', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValueOnce(null);
      jest.spyOn(userModel, 'findOne').mockResolvedValueOnce(existingUser);

      await expect(authService.register(registerDto)).rejects.toThrow(
        new HttpException(
          'Ya existe un usuario registrado con este nombre de usuario',
          HttpStatus.CONFLICT,
        ),
      );
    });

    it('should handle internal errors properly', async () => {
      jest
        .spyOn(userModel, 'findOne')
        .mockRejectedValueOnce(new Error('Internal error'));

      await expect(authService.register(registerDto)).rejects.toThrow(
        new HttpException('Internal error', HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('login', () => {
    it('should return a JWT token if credentials are valid', async () => {
      const findOneSpy = jest.spyOn(userModel, 'findOne');
      findOneSpy.mockResolvedValueOnce(existingUser);

      (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true);

      jwtService.sign = jest.fn().mockReturnValue('mockToken');

      const result = await authService.login(loginDto);

      expect(result).toBe('mockToken');
      expect(findOneSpy).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(bcrypt.compare).toHaveBeenCalledWith(
        'password123',
        'hashedPassword',
      );
      expect(jwtService.sign).toHaveBeenCalledWith({
        username: 'testuser',
        email: 'test@example.com',
        role: 'common',
      });
    });

    it('should throw an exception if credentials are invalid', async () => {
      jest.spyOn(userModel, 'findOne').mockResolvedValueOnce(null);

      await expect(authService.login(loginDto)).rejects.toThrow(
        new HttpException('Credenciales inválidas', HttpStatus.UNAUTHORIZED),
      );
    });

    it('should handle internal errors properly', async () => {
      jest
        .spyOn(userModel, 'findOne')
        .mockRejectedValueOnce(new Error('Internal error'));

      await expect(authService.login(loginDto)).rejects.toThrow(
        new HttpException('Internal error', HttpStatus.INTERNAL_SERVER_ERROR),
      );
    });
  });

  describe('validateUser', () => {
    it('should return validated user data', async () => {
      const payload = {
        username: 'testuser',
        role: 'common',
        email: 'test@example.com',
      };

      const result = await authService.validateUser(payload);

      expect(result).toEqual(payload);
    });
  });
});
