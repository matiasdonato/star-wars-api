import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DatabaseService } from './config/database/database.service';
import { databaseConfig } from './config/database/database.config';
import { UsersModule } from './users/user.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MoviesModule } from './movies/movies.module';
import { AuthModule } from './auth/auth.module';
import { ScheduleModule } from '@nestjs/schedule';
import { MoviesService } from './movies/movies.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    SequelizeModule.forRootAsync({
      useFactory: (configService: ConfigService) =>
        databaseConfig(configService),
      inject: [ConfigService],
    }),
    ScheduleModule.forRoot(),
    UsersModule,
    MoviesModule,
    AuthModule,
  ],
  providers: [AppService, DatabaseService, MoviesService],
  controllers: [AppController],
})
export class AppModule {}
