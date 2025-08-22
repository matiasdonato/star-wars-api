import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { Movie } from './movie.model';
import { responseErrorHandler } from '../common/utils/response.utils';
import { CreateMovieDto } from './dto/create-movie.dto';
import { MovieCreationAttributes } from 'src/common/types/movie.types';
import { UpdateMovieDto } from './dto/update-movie.dto';

const SWAPI_FILMS_URL = 'https://swapi.dev/api/films/';

@Injectable()
export class MoviesService {
  /**
   * Cron job que sincroniza las películas cada 15 minutos.
   */
  @Cron('0 */15 * * * *')
  async syncMovies(): Promise<object[] | undefined> {
    try {
      const response = await fetch(SWAPI_FILMS_URL);
      const data = await response.json();
      const formattedData = this.formatData(data.results);

      const bulkResponse = await Movie.bulkCreate(formattedData, {
        updateOnDuplicate: [
          'title',
          'description',
          'releaseDate',
          'director',
          'producer',
        ],
      });

      return bulkResponse;
    } catch (error) {
      responseErrorHandler(error);
    }
  }

  /**
   * Formatea los datos obtenidos de SWAPI para adaptarlos al modelo de Movie.
   * @param data Datos obtenidos desde SWAPI.
   * @returns Datos formateados.
   */
  private formatData(data: any[]): Partial<Movie>[] {
    return data.map((item) => ({
      title: item.title,
      description: item.opening_crawl,
      releaseDate: item.release_date ? new Date(item.release_date) : undefined,
      id: item.episode_id,
      director: item.director,
      producer: item.producer,
    }));
  }

  /**
   * Obtiene todas las películas de la base de datos.
   * @returns Lista de películas.
   */
  async getAllMovies(): Promise<Movie[] | undefined> {
    try {
      return await Movie.findAll({
        attributes: ['title', 'description', 'id'],
      });
    } catch (error) {
      responseErrorHandler(error);
    }
  }

  /**
   * Busca una película por ID.
   * @param id ID de la película.
   * @returns Película encontrada.
   */
  async getMovieById(id: number): Promise<Movie | undefined> {
    try {
      const result = await Movie.findByPk(id);
      if (!result) {
        throw new HttpException('Movie not found :(', HttpStatus.NOT_FOUND);
      }
      return result;
    } catch (error) {
      responseErrorHandler(error);
    }
  }

  /**
   * Crea una nueva película en la base de datos.
   * @param newMovie Datos de la nueva película.
   * @returns Película creada.
   */
  async createMovie(newMovie: CreateMovieDto): Promise<Movie | undefined> {
    try {
      const { description, title } = newMovie;
      if (!description || !title) {
        throw new HttpException(
          'Missing required fields',
          HttpStatus.BAD_REQUEST,
        );
      }

      const movieParsed: MovieCreationAttributes = {
        ...newMovie,
        releaseDate: newMovie.releaseDate
          ? new Date(newMovie.releaseDate)
          : null,
      };

      return await Movie.create(movieParsed);
    } catch (error) {
      responseErrorHandler(error);
    }
  }

  /**
   * Actualiza una película existente por ID.
   * @param id ID de la película a actualizar.
   * @param updateData Datos actualizados.
   * @returns Película actualizada.
   */
  async updateMovie(
    id: number,
    updateData: UpdateMovieDto,
  ): Promise<Movie | undefined> {
    try {
      const movie = await Movie.findByPk(id);
      if (!movie) {
        throw new HttpException('Movie id not found', HttpStatus.NOT_FOUND);
      }

      await movie.update(updateData);
      return movie;
    } catch (error) {
      responseErrorHandler(error);
    }
  }

  /**
   * Elimina una película por ID.
   * @param id ID de la película a eliminar.
   */
  async deleteMovie(id: number): Promise<void> {
    try {
      const movie = await Movie.findByPk(id);
      if (!movie) {
        throw new HttpException('Movie not found', HttpStatus.NOT_FOUND);
      }
      await movie.destroy();
    } catch (error) {
      responseErrorHandler(error);
    }
  }
}
