import { Module } from '@nestjs/common';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { SequelizeModule } from '@nestjs/sequelize';
import { Movie } from './movie.model';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [SequelizeModule.forFeature([Movie]), ScheduleModule.forRoot()],
  controllers: [MoviesController],
  providers: [MoviesService],
})
export class MoviesModule {}
