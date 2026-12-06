import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { STATUS_CODES } from 'node:http';
import { localNow } from '../database/timestamps';

/** Body of every error, identical in shape to the Java service's ErrorResponse. */
export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}

/**
 * Formats every error like the Java ArtifactGlobalExceptionHandler does.
 * One deliberate difference: unexpected errors return a generic message instead of the exception text,
 * which in the Java service can leak SQL or stack details to the client. The detail goes to the log.
 */
@Catch()
export class ErrorResponseFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected error occurred';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      const raw = typeof body === 'string' ? body : (body as { message?: unknown }).message;
      message = Array.isArray(raw) ? raw.join('; ') : typeof raw === 'string' ? raw : exception.message;
      if (status >= 500) this.logger.error(`${req.method} ${req.originalUrl}: ${message}`, exception.stack);
    } else {
      const err = exception instanceof Error ? exception : new Error(String(exception));
      this.logger.error(`${req.method} ${req.originalUrl}: ${err.message}`, err.stack);
    }

    const body: ErrorResponse = { timestamp: localNow(), status, error: STATUS_CODES[status] ?? 'Error', message, path: req.originalUrl.split('?')[0] };
    res.status(status).json(body);
  }
}
