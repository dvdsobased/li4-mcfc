import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { JwtPayload } from '../../common/types/api-envelope';
import { parseMcfcContextoHeader } from '../../common/utils/mcfc-contexto';
import { AuthenticatedRequest } from '../../common/decorators/current-user.decorator';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractBearer(request);
    if (!token) {
      throw new UnauthorizedException({
        codigo: 'UNAUTHORIZED',
        mensagem: 'Token de autenticação em falta.',
      });
    }

    try {
      const payload = this.jwtService.verify<JwtPayload>(token);
      request.user = payload;
      const headerCtx = parseMcfcContextoHeader(
        request.headers['x-mcfc-contexto'] as string | undefined,
      );
      if (headerCtx) {
        request.mcfcContexto = headerCtx;
      }
      return true;
    } catch {
      throw new UnauthorizedException({
        codigo: 'UNAUTHORIZED',
        mensagem: 'Token inválido ou expirado.',
      });
    }
  }

  private extractBearer(request: Request): string | undefined {
    const auth = request.headers.authorization;
    if (!auth?.startsWith('Bearer ')) {
      return undefined;
    }
    return auth.slice(7);
  }
}
