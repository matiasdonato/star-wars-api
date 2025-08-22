import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('API de Películas y Series')
  .setDescription('Documentación de la API de Películas y Series')
  .setVersion('1.0')
  .addBearerAuth()
  .build();
