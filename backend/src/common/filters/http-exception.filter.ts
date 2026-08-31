import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Normalizes every error response (validation failures, NotFoundException,
 * ConflictException, unexpected crashes, ...) into one consistent shape:
 *
 *   { statusCode, message, error, timestamp, path }
 *
 * `@Catch()` with no argument means this handles ALL exceptions, not just
 * HttpException — so an unexpected bug produces the same clean JSON shape
 * (with a generic message, no stack trace) instead of leaking internals.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const statusCode = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    if (isHttpException) {
      const body = exception.getResponse();
      // class-validator's ValidationPipe throws a BadRequestException whose
      // response body is `{ message: string[], error, statusCode }`;
      // other HttpExceptions (e.g. `new NotFoundException('...')`) have a
      // plain string response. Handle both.
      if (typeof body === 'string') {
        message = body;
      } else {
        const bodyObj = body as { message?: string | string[]; error?: string };
        message = bodyObj.message ?? exception.message;
        error = bodyObj.error ?? error;
      }
      if (error === 'Internal Server Error') {
        error = exception.name.replace(/Exception$/, '');
      }
    } else {
      // Unexpected, non-HttpException error — log the real cause for
      // debugging but never expose it to the client.
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(statusCode).json({
      statusCode,
      message,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
