import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Request } from 'express';
import { AuditService } from './audit.service';
import { JwtPayload } from '../common/types/api-envelope';

const SKIP_PREFIXES = ['/api/v1/health', '/api/v1/auth/magic-link'];

function mapTipoEvento(method: string, path: string): string | null {
  const p = path.replace(/^\/api\/v1/, '');
  if (method === 'POST' && p.startsWith('/pagamentos') && !p.includes('/entregas')) {
    return 'pag.pagamento.criado';
  }
  if (method === 'POST' && p.includes('/pagamentos/') && p.endsWith('/validar')) {
    return 'pag.pagamento.validado';
  }
  if (method === 'POST' && p.includes('/pagamentos/') && p.endsWith('/rejeitar')) {
    return 'pag.pagamento.rejeitado';
  }
  if (method === 'POST' && p.startsWith('/financeiro/lancamentos')) {
    return 'fin.lancamento.criado';
  }
  if (method === 'POST' && p.includes('/validar') && p.includes('/lancamentos')) {
    return 'fin.lancamento.validado';
  }
  if (method === 'PUT' && p.includes('/campo/eventos/') && p.includes('/presencas')) {
    return 'campo.presenca.registada';
  }
  if (method === 'PUT' && p.includes('/convocatoria')) {
    return 'campo.convocatoria.alterada';
  }
  if (method === 'POST' && p.startsWith('/organizacao/atribuicoes')) {
    return 'org.papel.atribuir';
  }
  if (method === 'DELETE' && p.startsWith('/organizacao/atribuicoes/')) {
    return 'org.papel.revogar';
  }
  if (method === 'POST' && (p === '/temporadas/abrir' || p.endsWith('/abrir'))) {
    return 'temporada.aberta';
  }
  return null;
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly audit: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<Request & { user?: JwtPayload }>();
    const method = req.method.toUpperCase();

    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return next.handle();
    }

    const path = req.originalUrl ?? req.url;
    if (SKIP_PREFIXES.some((prefix) => path.startsWith(prefix))) {
      return next.handle();
    }

    const tipoEvento = mapTipoEvento(method, path);
    if (!tipoEvento) {
      return next.handle();
    }

    return next.handle().pipe(
      tap(async (body) => {
        const user = req.user;
        if (!user?.sub) {
          return;
        }
        const envelope = body as { sucesso?: boolean; dados?: Record<string, unknown> };
        if (envelope?.sucesso === false) {
          return;
        }
        const dados = envelope?.dados ?? {};
        const idAlvo =
          (typeof dados.id === 'string' && dados.id) ||
          (typeof dados.atribuicao_id === 'string' && dados.atribuicao_id) ||
          (typeof dados.temporada_id === 'string' && dados.temporada_id) ||
          (typeof dados.temporada_nova_id === 'string' && dados.temporada_nova_id) ||
          'desconhecido';

        const ctxHeader = req.headers['x-mcfc-contexto'];
        let temporadaId: string | undefined;
        if (typeof ctxHeader === 'string') {
          try {
            const parsed = JSON.parse(ctxHeader) as { temporada_id?: string };
            temporadaId = parsed.temporada_id;
          } catch {
            /* ignorar header inválido */
          }
        }

        try {
          await this.audit.emit({
            actorId: user.sub,
            tipoEvento,
            entidadeAlvo: path.split('/').filter(Boolean)[2] ?? 'recurso',
            idAlvo,
            temporadaId:
              temporadaId ??
              (typeof dados.temporada_id === 'string' ? dados.temporada_id : undefined),
            payload: { metodo: method, path },
            ipOrigem: req.ip,
          });
        } catch {
          /* auditoria não deve falhar o pedido */
        }
      }),
    );
  }
}
