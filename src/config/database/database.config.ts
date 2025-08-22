import { SequelizeModuleOptions } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { User } from 'src/users/user.model';
import { Movie } from 'src/movies/movie.model';

export const databaseConfig = (
  configService: ConfigService,
): SequelizeModuleOptions => {
  return {
    dialect: 'mysql',
    host: configService.get<string>('DATABASE_HOST'), // Cargar el valor del host en el archivo .env
    port: configService.get<number>('DATABASE_PORT'), // Cargar el valor del puerto en el archivo .env
    username: configService.get<string>('DATABASE_USERNAME'), // Cargar el valor del usuario en el archivo .env
    password: configService.get<string>('DATABASE_PASSWORD'), // Cargar el valor de la contraseña en el archivo .env
    database: configService.get<string>('DATABASE_NAME'), // Cargar el valor del nombre de la DB en el archivo .env
    models: [User, Movie],
    synchronize: true,
    logging: console.log, // Para ver las consultas SQL que se están ejecutando en la terminal
  };
};
