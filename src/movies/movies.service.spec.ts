import { Test, TestingModule } from '@nestjs/testing';
import { MoviesService } from './movies.service';
import { Movie } from './movie.model';
import { getModelToken } from '@nestjs/sequelize';
import { HttpException, HttpStatus } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';

describe('MoviesService', () => {
  let service: MoviesService;
  let movieModel: typeof Movie;

  beforeEach(async () => {
    const sequelize = new Sequelize({
      dialect: 'sqlite',
      storage: ':memory:',
    });
    sequelize.addModels([Movie]);
    await sequelize.sync();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MoviesService,
        {
          provide: getModelToken(Movie),
          useValue: Movie,
        },
      ],
    }).compile();

    service = module.get<MoviesService>(MoviesService);
    movieModel = module.get<typeof Movie>(getModelToken(Movie));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('syncMovies', () => {
    it('should sync movies from SWAPI', async () => {
      const swapiResponse = {
        results: [
          {
            title: 'A New Hope',
            opening_crawl: 'It is a period of civil war...',
            release_date: '1977-05-25',
            episode_id: 4,
            director: 'George Lucas',
            producer: 'Gary Kurtz, Rick McCallum',
          },
        ],
      };

      const formattedData = [
        {
          title: 'A New Hope',
          description: 'It is a period of civil war...',
          releaseDate: new Date('1977-05-25'),
          id: 4,
          director: 'George Lucas',
          producer: 'Gary Kurtz, Rick McCallum',
        },
      ];

      global.fetch = jest.fn().mockResolvedValue({
        json: jest.fn().mockResolvedValue(swapiResponse),
      });

      const bulkCreateSpy = jest
        .spyOn(movieModel, 'bulkCreate')
        .mockResolvedValue(formattedData as any);

      const result = await service.syncMovies();
      expect(result).toEqual(formattedData);
      expect(bulkCreateSpy).toHaveBeenCalledWith(formattedData, {
        updateOnDuplicate: [
          'title',
          'description',
          'releaseDate',
          'director',
          'producer',
        ],
      });
    });

    it('should handle errors', async () => {
      global.fetch = jest.fn().mockRejectedValue(new Error('Error'));
      await expect(service.syncMovies()).rejects.toThrow('Error');
    });
  });

  describe('getAllMovies', () => {
    it('should return an array of movies', async () => {
      const movies = [{ id: 1, title: 'Test Movie' }];
      const findAllSpy = jest
        .spyOn(movieModel, 'findAll')
        .mockResolvedValue(movies as any);
      expect(await service.getAllMovies()).toEqual(movies);
      expect(findAllSpy).toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      jest.spyOn(movieModel, 'findAll').mockRejectedValue(new Error('Error'));
      await expect(service.getAllMovies()).rejects.toThrow('Error');
    });
  });

  describe('getMovieById', () => {
    it('should return a movie by id', async () => {
      const movie = { id: 1, title: 'Test Movie' };
      const findByPkSpy = jest
        .spyOn(movieModel, 'findByPk')
        .mockResolvedValue(movie as any);
      expect(await service.getMovieById(1)).toEqual(movie);
      expect(findByPkSpy).toHaveBeenCalledWith(1);
    });

    it('should throw an error if movie not found', async () => {
      jest.spyOn(movieModel, 'findByPk').mockResolvedValue(null);
      await expect(service.getMovieById(1)).rejects.toThrow(
        new HttpException('Movie not found :(', HttpStatus.NOT_FOUND),
      );
    });

    it('should handle errors', async () => {
      jest.spyOn(movieModel, 'findByPk').mockRejectedValue(new Error('Error'));
      await expect(service.getMovieById(1)).rejects.toThrow('Error');
    });
  });

  describe('createMovie', () => {
    it('should create a new movie', async () => {
      const newMovie = { title: 'Test Movie', description: 'Test Description' };
      const createdMovie = { id: 1, ...newMovie };

      const createSpy = jest
        .spyOn(movieModel, 'create')
        .mockResolvedValue(createdMovie as any);

      expect(await service.createMovie(newMovie as any)).toEqual(createdMovie);
      expect(createSpy).toHaveBeenCalledWith({
        ...newMovie,
        releaseDate: null,
      });
    });

    it('should throw an error if required fields are missing', async () => {
      const newMovie = { title: '' };
      await expect(service.createMovie(newMovie as any)).rejects.toThrow(
        new HttpException('Missing required fields', HttpStatus.BAD_REQUEST),
      );
    });

    it('should handle errors', async () => {
      const newMovie = { title: 'Test Movie', description: 'Test Description' };
      jest.spyOn(movieModel, 'create').mockRejectedValue(new Error('Error'));
      await expect(service.createMovie(newMovie as any)).rejects.toThrow(
        'Error',
      );
    });
  });

  describe('updateMovie', () => {
    it('should update an existing movie', async () => {
      const updateData = { title: 'Updated Movie' };
      const movie = { id: 1, title: 'Test Movie', update: jest.fn() };
      const findByPkSpy = jest
        .spyOn(movieModel, 'findByPk')
        .mockResolvedValue(movie as any);
      const updateSpy = jest
        .spyOn(movie, 'update')
        .mockResolvedValue(movie as any);

      expect(await service.updateMovie(1, updateData as any)).toEqual(movie);
      expect(findByPkSpy).toHaveBeenCalledWith(1);
      expect(updateSpy).toHaveBeenCalledWith(updateData);
      expect(await service.updateMovie(1, updateData as any)).toEqual(movie);
    });

    it('should throw an error if movie not found', async () => {
      jest.spyOn(movieModel, 'findByPk').mockResolvedValue(null);
      await expect(service.updateMovie(1, {} as any)).rejects.toThrow(
        new HttpException('Movie id not found', HttpStatus.NOT_FOUND),
      );
    });

    it('should handle errors', async () => {
      jest.spyOn(movieModel, 'findByPk').mockRejectedValue(new Error('Error'));
      await expect(service.updateMovie(1, {} as any)).rejects.toThrow('Error');
    });
  });

  describe('deleteMovie', () => {
    it('should delete a movie by id', async () => {
      const movie = { id: 1, destroy: jest.fn() };
      const findByPkSpy = jest
        .spyOn(movieModel, 'findByPk')
        .mockResolvedValue(movie as any);
      const destroySpy = jest
        .spyOn(movie, 'destroy')
        .mockResolvedValue(undefined);

      await service.deleteMovie(1);

      expect(findByPkSpy).toHaveBeenCalledWith(1);
      expect(destroySpy).toHaveBeenCalled();
      await service.deleteMovie(1);
      expect(movie.destroy).toHaveBeenCalled();
    });

    it('should throw an error if movie not found', async () => {
      jest.spyOn(movieModel, 'findByPk').mockResolvedValue(null);
      await expect(service.deleteMovie(1)).rejects.toThrow(
        new HttpException('Movie not found', HttpStatus.NOT_FOUND),
      );
    });

    it('should handle errors', async () => {
      jest.spyOn(movieModel, 'findByPk').mockRejectedValue(new Error('Error'));
      await expect(service.deleteMovie(1)).rejects.toThrow('Error');
    });
  });
});
