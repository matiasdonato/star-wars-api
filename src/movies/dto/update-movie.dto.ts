import { IsString, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateMovieDto {
  @ApiProperty({
    example: 'A New Hope',
    description: 'Title of the movie',
    required: false,
  })
  @IsString()
  title?: string;

  @ApiProperty({
    example: 'It is a period of civil war...',
    description: 'Opening crawl text of the movie',
    required: false,
  })
  @IsString()
  description?: string;

  @ApiProperty({
    example: '1977-05-25',
    description: 'Release date of the movie',
    required: false,
  })
  @IsDateString()
  releaseDate?: string;

  @ApiProperty({
    example: 'George Lucas',
    description: 'Director of the movie',
    required: false,
  })
  @IsString()
  director?: string;

  @ApiProperty({
    example: 'Gary Kurtz',
    description: 'Producer of the movie',
    required: false,
  })
  @IsString()
  producer?: string;
}
