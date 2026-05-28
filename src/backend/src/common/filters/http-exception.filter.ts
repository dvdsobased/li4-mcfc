import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ApiErrorEnvelope } from '../types/api-envelope';

@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let codigo = 'INTERNAL_ERROR';
    let mensagem = 'Erro interno do servidor.';
    let detalhes: unknown[] | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        mensagem = body;
        codigo = this.codigoFromStatus(status);
      } else if (typeof body === 'object' && body !== null) {
        const obj = body as Record<string, unknown>;
        codigo =
          (typeof obj.codigo === 'string' && obj.codigo) ||
          this.codigoFromStatus(status);
        mensagem =
          (typeof obj.mensagem === 'string' && obj.mensagem) ||
          (typeof obj.message === 'string' && obj.message) ||
          mensagem;
        if (Array.isArray(obj.detalhes)) {
          detalhes = obj.detalhes;
        } else if (Array.isArray(obj.message)) {
          detalhes = obj.message as unknown[];
          mensagem = 'Validação falhou.';
          codigo = 'VALIDATION_ERROR';
        }
      }
    }

    const envelope: ApiErrorEnvelope = {
      sucesso: false,
      dados: null,
      erro: {
        codigo,
        mensagem,
        ...(detalhes ? { detalhes } : {}),
      },
    };

    response.status(status).json(envelope);
  }

  private codigoFromStatus(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'VALIDATION_ERROR';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      default:
        return 'INTERNAL_ERROR';
    }
  }
}
