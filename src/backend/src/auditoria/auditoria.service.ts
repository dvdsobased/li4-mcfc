import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditoriaListQueryDto } from './dto/auditoria-list-query.dto';

function buildWhere(query: AuditoriaListQueryDto): Prisma.EventoAuditoriaWhereInput {
  const where: Prisma.EventoAuditoriaWhereInput = {};
  if (query.tipo_evento) {
    where.tipoEvento = query.tipo_evento;
  }
  if (query.actor_id) {
    where.actorId = query.actor_id;
  }
  if (query.entidade_alvo) {
    where.entidadeAlvo = query.entidade_alvo;
  }
  if (query.desde || query.ate) {
    where.timestamp = {};
    if (query.desde) {
      where.timestamp.gte = new Date(query.desde);
    }
    if (query.ate) {
      where.timestamp.lte = new Date(query.ate);
    }
  }
  return where;
}

@Injectable()
export class AuditoriaService {
  constructor(private readonly prisma: PrismaService) {}

  async listEventos(query: AuditoriaListQueryDto) {
    const where = buildWhere(query);
    const limite = Math.min(query.limite ?? 50, 200);
    const pagina = query.pagina ?? 1;
    const skip = (pagina - 1) * limite;

    const [total, rows, facetasTipos, facetasActores] = await Promise.all([
      this.prisma.eventoAuditoria.count({ where }),
      this.prisma.eventoAuditoria.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        skip,
        take: limite,
        include: {
          actor: {
            select: {
              id: true,
              email: true,
              pessoa: { select: { nome: true } },
            },
          },
        },
      }),
      this.prisma.eventoAuditoria.groupBy({
        by: ['tipoEvento'],
        where,
        _count: { _all: true },
        orderBy: { _count: { tipoEvento: 'desc' } },
        take: 20,
      }),
      this.prisma.eventoAuditoria.groupBy({
        by: ['actorId'],
        where,
        _count: { _all: true },
        orderBy: { _count: { actorId: 'desc' } },
        take: 15,
      }),
    ]);

    const actorIds = facetasActores.map((f) => f.actorId);
    const actores = actorIds.length
      ? await this.prisma.utilizador.findMany({
          where: { id: { in: actorIds } },
          select: {
            id: true,
            email: true,
            pessoa: { select: { nome: true } },
          },
        })
      : [];
    const actorMap = new Map(actores.map((a) => [a.id, a]));

    return {
      dados: rows.map((e) => this.mapEvento(e)),
      meta: {
        total,
        pagina,
        limite,
        total_paginas: Math.max(1, Math.ceil(total / limite)),
      },
      facetas: {
        tipos_evento: facetasTipos.map((f) => ({
          tipo_evento: f.tipoEvento,
          total: f._count._all,
        })),
        actores: facetasActores.map((f) => {
          const actor = actorMap.get(f.actorId);
          return {
            actor_id: f.actorId,
            email: actor?.email ?? '—',
            nome: actor?.pessoa?.nome ?? actor?.email ?? '—',
            total: f._count._all,
          };
        }),
      },
    };
  }

  async exportEventos(query: AuditoriaListQueryDto) {
    const where = buildWhere(query);
    const rows = await this.prisma.eventoAuditoria.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: 5000,
      include: {
        actor: {
          select: {
            id: true,
            email: true,
            pessoa: { select: { nome: true } },
          },
        },
      },
    });

    return {
      exportado_em: new Date().toISOString(),
      filtros: {
        tipo_evento: query.tipo_evento ?? null,
        actor_id: query.actor_id ?? null,
        entidade_alvo: query.entidade_alvo ?? null,
        desde: query.desde ?? null,
        ate: query.ate ?? null,
      },
      total: rows.length,
      eventos: rows.map((e) => this.mapEvento(e)),
    };
  }

  private mapEvento(e: {
    id: string;
    timestamp: Date;
    tipoEvento: string;
    entidadeAlvo: string | null;
    idAlvo: string | null;
    temporadaId: string | null;
    payloadJson: Prisma.JsonValue;
    actor: {
      id: string;
      email: string;
      pessoa: { nome: string } | null;
    };
  }) {
    return {
      id: e.id,
      timestamp: e.timestamp.toISOString(),
      tipo_evento: e.tipoEvento,
      entidade_alvo: e.entidadeAlvo,
      id_alvo: e.idAlvo,
      temporada_id: e.temporadaId,
      payload_json: e.payloadJson,
      actor: {
        id: e.actor.id,
        email: e.actor.email,
        nome: e.actor.pessoa?.nome ?? e.actor.email,
      },
    };
  }
}
