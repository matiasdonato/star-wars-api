import {
  Controller,
  Post,
  Body,
  Res,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Autorizador') // Etiqueta para la documentación Swagger.
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Endpoint para registrar un nuevo usuario.
   * @param register - DTO con los datos de registro del usuario.
   * @param res - Respuesta de Express.
   * @returns Respuesta HTTP con mensaje de éxito o error.
   */
  @Post('sign-up')
  @HttpCode(HttpStatus.CREATED)
  async signUp(
    @Body() register: RegisterDto,
    @Res() res: Response,
  ): Promise<Response> {
    const username = await this.authService.register(register);
    return res.status(HttpStatus.CREATED).json({
      message: `User ${username} created successfully`,
    });
  }

  /**
   * Endpoint para iniciar sesión con credenciales.
   * @param loginDto - DTO con los datos de inicio de sesión.
   * @param res - Respuesta de Express.
   * @returns Respuesta HTTP con el token de acceso o error.
   */
  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res() res: Response,
  ): Promise<Response> {
    const accessToken = await this.authService.login(loginDto);
    return res.status(HttpStatus.OK).json({
      message: 'Login successful',
      access_token: accessToken,
    });
  }
}
