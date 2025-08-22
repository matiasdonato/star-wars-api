import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { HttpStatus } from '@nestjs/common';

describe('AuthController', () => {
  let authController: AuthController;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            register: jest.fn(),
            login: jest.fn(),
          },
        },
      ],
    }).compile();

    authController = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  describe('signUp', () => {
    it('should return a success message when user is created', async () => {
      const mockRegisterDto: RegisterDto = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'testpass',
      };
      const mockResponse: any = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      jest.spyOn(authService, 'register').mockResolvedValue('testuser');

      await authController.signUp(mockRegisterDto, mockResponse);

      expect(authService.register).toHaveBeenCalledWith(mockRegisterDto);
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.CREATED);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'User testuser created successfully',
      });
    });
  });

  describe('login', () => {
    it('should return a success message with an access token', async () => {
      const mockLoginDto: LoginDto = {
        email: 'test@example.com',
        password: 'testpass',
      };
      const mockResponse: any = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      jest.spyOn(authService, 'login').mockResolvedValue('mockAccessToken');

      await authController.login(mockLoginDto, mockResponse);

      expect(authService.login).toHaveBeenCalledWith(mockLoginDto);
      expect(mockResponse.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(mockResponse.json).toHaveBeenCalledWith({
        message: 'Login successful',
        access_token: 'mockAccessToken',
      });
    });
  });
});
