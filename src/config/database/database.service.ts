import { Injectable, OnModuleInit } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { MoviesService } from 'src/movies/movies.service';

@Injectable()
export class DatabaseService implements OnModuleInit {
  constructor(
    private sequelize: Sequelize,
    private moviesService: MoviesService, // Inyecta el servicio de películas
  ) {}

  async onModuleInit() {
    try {
      await this.sequelize.authenticate();
      console.log('Conexión a la base de datos establecida con éxito.');

      await this.sequelize.sync(); // Sincronización de tablas
      console.log('Tablas sincronizadas.');

      await this.moviesService.syncMovies(); // Llamamos al cron desde el servicio de movies para sincronizar las películas originales al iniciar el servidor
      // Configuración del AUTO_INCREMENT para la tabla Movies
      await this.sequelize.query('ALTER TABLE Movies AUTO_INCREMENT = 7;'); // Seteo el AUTO_INCREMENT en 7 para que las nuevas peliculas no sean soobreescritas por las 6 primeras originales al ejecutarse el cron
      console.log('AUTO_INCREMENT configurado en 7 para la tabla Movies.');
    } catch (error) {
      console.error('Error al conectar con la base de datos:', error);
    }
  }
}
