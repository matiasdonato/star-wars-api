import { HttpException, HttpStatus } from '@nestjs/common';

export function responseErrorHandler(error: unknown) {
  const errorMessage = error instanceof Error ? error.message : 'Unknown error';
  if (error instanceof HttpException) {
    throw new HttpException(errorMessage, error.getStatus());
  }
  throw new HttpException(errorMessage, HttpStatus.INTERNAL_SERVER_ERROR);
}
