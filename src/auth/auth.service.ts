import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/user.model';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { responseErrorHandler } from '../common/utils/response.utils';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  /**
   * Registra un nuevo usuario en la base de datos.
   * @param registerDto - DTO con los datos de registro del usuario.
   * @returns El nombre de usuario registrado o lanza una excepción si ocurre un error.
   */
  async register(registerDto: RegisterDto): Promise<string> {
    const { username, email, password } = registerDto;

    try {
      // Verificar si el email ya está registrado
      const existingUserByEmail = await User.findOne({ where: { email } });
      if (existingUserByEmail) {
        throw new HttpException(
          'Ya existe un usuario registrado con este email',
          HttpStatus.CONFLICT,
        );
      }

      // Verificar si el nombre de usuario ya está registrado
      const existingUserByUsername = await User.findOne({
        where: { username },
      });
      if (existingUserByUsername) {
        throw new HttpException(
          'Ya existe un usuario registrado con este nombre de usuario',
          HttpStatus.CONFLICT,
        );
      }

      // Hashear la contraseña
      const hashedPassword: string = await bcrypt.hash(password, 10);

      // Crear y guardar el nuevo usuario
      const user = new User();
      user.email = email;
      user.password = hashedPassword;
      user.role = 'common';
      user.username = username;
      await user.save();

      return user.username;
    } catch (error: unknown) {
      responseErrorHandler(error);
      throw error; // Re-lanzar el error después de manejarlo
    }
  }

  /**
   * Inicia sesión con las credenciales proporcionadas.
   * @param loginDto - DTO con los datos de inicio de sesión.
   * @returns Un token JWT si las credenciales son válidas, o lanza una excepción si no lo son.
   */
  async login(loginDto: LoginDto): Promise<string> {
    const { email, password } = loginDto;

    try {
      // Buscar al usuario por email
      const user = await User.findOne({ where: { email } });

      // Validar si el usuario existe y si la contraseña es correcta
      if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new HttpException(
          'Credenciales inválidas',
          HttpStatus.UNAUTHORIZED,
        );
      }

      // Crear el payload para el token JWT
      const payload = {
        username: user.username,
        email: user.email,
        role: user.role,
      };

      // Firmar y devolver el token
      return this.jwtService.sign(payload);
    } catch (error: unknown) {
      responseErrorHandler(error);
      throw error; // Re-lanzar el error después de manejarlo
    }
  }

  /**
   * Valida la información del usuario desde el payload de un token JWT.
   * @param payload - Información contenida en el token JWT.
   * @returns Un objeto con los datos validados del usuario.
   */
  validateUser(payload: {
    username: string;
    role: string;
    email: string;
  }): Promise<{ username: string; role: string; email: string }> {
    return Promise.resolve({
      username: payload.username,
      role: payload.role,
      email: payload.email,
    });
  }
}
