import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { Rfc9457Exception } from './rfc9457.exception.js';

@Catch()
export class Rfc9457ExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(Rfc9457ExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const rfc9457 = this.toRfc9457(exception);

    response.status(rfc9457.status as number).json(rfc9457);
  }

  private toRfc9457(exception: unknown): Record<string, unknown> {
    if (exception instanceof Rfc9457Exception) {
      return {
        type: exception.type,
        title: exception.title,
        status: exception.status,
        detail: exception.detail,
        code: exception.code,
        ...(exception.traceId && { traceId: exception.traceId }),
      };
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const response = exception.getResponse();

      let message: string;
      let code: string;

      if (typeof response === 'string') {
        message = response;
        code = this.statusToCode(status);
      } else if (typeof response === 'object' && response !== null) {
        const resp = response as Record<string, unknown>;
        message = (resp.message as string) ?? 'Unknown error';
        code = (resp.code as string) ?? this.statusToCode(status);
      } else {
        message = 'Unknown error';
        code = this.statusToCode(status);
      }

      const statusTitles: Record<number, string> = {
        400: 'Bad Request',
        401: 'Unauthorized',
        403: 'Forbidden',
        404: 'Not Found',
        409: 'Conflict',
        410: 'Gone',
        422: 'Unprocessable Entity',
        429: 'Too Many Requests',
        500: 'Internal Server Error',
      };

      return {
        type: `https://api.tiloo.app/errors/${code.toLowerCase()}`,
        title: statusTitles[status] ?? 'Error',
        status,
        detail: message,
        code,
      };
    }

    this.logger.error('Unhandled exception', exception instanceof Error ? exception.stack : String(exception));

    return {
      type: 'https://api.tiloo.app/errors/internal',
      title: 'Internal Server Error',
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      detail: 'An unexpected error occurred.',
      code: 'INTERNAL',
    };
  }

  private statusToCode(status: number): string {
    const codes: Record<number, string> = {
      400: 'VALIDATION_FAILED',
      401: 'TOKEN_EXPIRED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      409: 'POLICY_VERSION_CONFLICT',
      410: 'PAIRING_EXPIRED',
      422: 'AGE_BAND_MISMATCH',
      429: 'RATE_LIMITED',
      500: 'INTERNAL',
    };
    return codes[status] ?? 'ERROR';
  }
}
