import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiResponse } from '../response/api-response';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const res = exception.getResponse();

    const resObj = res as Record<string, unknown>;
    const message =
      typeof res === 'object' && res !== null && 'message' in res
        ? Array.isArray(resObj['message'])
          ? (resObj['message'] as string[]).join(', ')
          : String(resObj['message'])
        : exception.message;

    response.status(status).json(ApiResponse.error(status, message));
  }
}
