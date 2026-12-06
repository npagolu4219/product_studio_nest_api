import { InternalServerErrorException, NotFoundException } from '@nestjs/common';

/** Same messages as the Java service's ResourceNotFoundException / AppServiceException, so clients see no change. */
export const notFound = (message: string) => new NotFoundException(message);
export const serviceError = (message: string) => new InternalServerErrorException(message);
