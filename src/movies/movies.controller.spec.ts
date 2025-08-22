import { Test, TestingModule } from '@nestjs/testing';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CreateMovieDto } from './dto/create-movie.dto';
import { HttpStatus } from '@nestjs/common';
import { Movie } from './movie.model';

describe('MoviesController', () => {
  let controller: MoviesController;
  let service: MoviesService;

  const movieResult: Movie = {
    id: 1,
    title: 'Test Movie',
    description: 'Test Movie Description',
    $add: jest.fn(),
    $set: jest.fn(),
    $get: jest.fn(),
    $count: jest.fn(),
    // Add other required properties and methods here
  } as unknown as Movie;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MoviesController],
      providers: [
        {
          provide: MoviesService,
          useValue: {
            syncMovies: jest.fn(),
            getAllMovies: jest.fn(),
            getMovieById: jest.fn(),
            createMovie: jest.fn(),
            updateMovie: jest.fn(),
            deleteMovie: jest.fn(),
          },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<MoviesController>(MoviesController);
    service = module.get<MoviesService>(MoviesService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('syncMovies', () => {
    it('should synchronize movies', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await controller.syncMovies(res as any);

      expect(service.syncMovies).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Synchronization successful!',
      });
    });
  });

  describe('getAllMovies', () => {
    it('should return all movies', async () => {
      jest.spyOn(service, 'getAllMovies').mockResolvedValue([movieResult]);

      expect(await controller.getAllMovies()).toStrictEqual([movieResult]);
    });
  });

  describe('getMovieById', () => {
    it('should return a movie by id', async () => {
      jest.spyOn(service, 'getMovieById').mockResolvedValue(movieResult);

      expect(await controller.getMovieById('1')).toBe(movieResult);
    });
  });

  describe('createMovie', () => {
    it('should create a new movie', async () => {
      const newMovie: CreateMovieDto = {
        title: 'New Movie',
        description: 'Movie Description',
      };
      const result: Movie = {
        id: 1,
        ...newMovie,
        $add: jest.fn(),
        $set: jest.fn(),
        $get: jest.fn(),
        $count: jest.fn(),
        // Add other required properties and methods here
      } as unknown as Movie;
      jest.spyOn(service, 'createMovie').mockResolvedValue(result);

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await controller.createMovie(newMovie, res as any);

      expect(service.createMovie).toHaveBeenCalledWith(newMovie);
      expect(res.status).toHaveBeenCalledWith(HttpStatus.CREATED);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Movie created successfully!',
        data: result,
      });
    });
  });

  describe('updateMovie', () => {
    it('should update a movie', async () => {
      const updateMovieDto: CreateMovieDto = {
        title: 'Updated Movie',
        description: 'Updated Description',
      };

      const result: Movie = {
        id: 1,
        ...updateMovieDto,
        $add: jest.fn(),
        $set: jest.fn(),
        $get: jest.fn(),
        $count: jest.fn(),
        // Add other required properties and methods here
      } as unknown as Movie;
      jest.spyOn(service, 'updateMovie').mockResolvedValue(result);

      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await controller.updateMovie('1', updateMovieDto, res as any);

      expect(service.updateMovie).toHaveBeenCalledWith(1, updateMovieDto);
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Movie updated successfully!',
        data: result,
      });
    });
  });

  describe('deleteMovie', () => {
    it('should delete a movie', async () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      await controller.deleteMovie('1', res as any);

      expect(service.deleteMovie).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(HttpStatus.OK);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Movie deleted successfully!',
      });
    });
  });
});
