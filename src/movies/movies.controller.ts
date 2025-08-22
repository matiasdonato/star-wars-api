import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Post,
  Put,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Response } from 'express';
import { MoviesService } from './movies.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateMovieDto } from './dto/create-movie.dto';

/**
 * Controlador para manejar las operaciones relacionadas con las películas.
 * Contiene endpoints protegidos por JWT y roles de usuario.
 */
@ApiTags('Peliculas') // Etiqueta para la documentación Swagger.
@Controller('movies')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  /**
   * Sincroniza las películas desde la API de Star Wars (SWAPI).
   * Solo accesible para usuarios con el rol 'admin'.
   */
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post('sync-movies')
  @Roles('admin')
  async syncMovies(@Res() res: Response) {
    await this.moviesService.syncMovies();

    return res.status(HttpStatus.OK).json({
      message: 'Synchronization successful!',
    });
  }

  /**
   * Obtiene todas las películas de la base de datos.
   * Endpoint público.
   */
  @Get('get-all')
  getAllMovies() {
    return this.moviesService.getAllMovies();
  }

  /**
   * Obtiene una película específica por su ID.
   * Requiere autenticación JWT.
   */
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('get-movie-by-id/:id')
  getMovieById(@Param('id') id: string) {
    return this.moviesService.getMovieById(parseInt(id));
  }

  /**
   * Crea una nueva película en la base de datos.
   * Solo accesible para usuarios con el rol 'admin'.
   */
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('create-movie')
  async createMovie(@Body() newMovie: CreateMovieDto, @Res() res: Response) {
    const createMovieResult = await this.moviesService.createMovie(newMovie);

    return res.status(HttpStatus.CREATED).json({
      message: 'Movie created successfully!',
      data: createMovieResult,
    });
  }

  /**
   * Actualiza una película existente en la base de datos.
   * Solo accesible para usuarios con el rol 'admin'.
   */
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Put('update-movie/:id')
  async updateMovie(
    @Param('id') id: string,
    @Body() updateMovieDto: CreateMovieDto,
    @Res() res: Response,
  ) {
    const updateMovieResult = await this.moviesService.updateMovie(
      parseInt(id),
      updateMovieDto,
    );

    return res.status(HttpStatus.OK).json({
      message: 'Movie updated successfully!',
      data: updateMovieResult,
    });
  }

  /**
   * Elimina una película de la base de datos por su ID.
   * Solo accesible para usuarios con el rol 'admin'.
   */
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete('delete-movie/:id')
  async deleteMovie(@Param('id') id: string, @Res() res: Response) {
    await this.moviesService.deleteMovie(parseInt(id));

    return res.status(HttpStatus.OK).json({
      message: 'Movie deleted successfully!',
    });
  }
}
