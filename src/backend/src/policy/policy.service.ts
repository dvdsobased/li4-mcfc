import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { McfcContexto } from '../common/types/api-envelope';
import { mergeContexto, scopesMatch } from '../common/utils/mcfc-contexto';

@Injectable()
export class PolicyService {
  constructor(private readonly prisma: PrismaService) {}

  async getEffectiveCapabilities(
    utilizadorId: string,
    contextoHeader?: McfcContexto,
  ): Promise<string[]> {
    const persisted = await this.getPersistedContexto(utilizadorId);
    const contexto = mergeContexto(persisted, contextoHeader);

    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);

    const atribuicoes = await this.prisma.atribuicaoPapel.findMany({
      where: {
        utilizadorId,
        dataInicio: { lte: hoje },
        OR: [{ dataFim: null }, { dataFim: { gte: hoje } }],
      },
      include: {
        papel: {
          include: {
            permissoes: {
              include: { permissao: true },
            },
          },
        },
      },
    });

    const capabilities = new Set<string>();

    for (const atrib of atribuicoes) {
      const scopes = (atrib.scopes as Record<string, unknown>) ?? {};
      if (!scopesMatch(scopes, contexto)) {
        continue;
      }
      if (
        contexto.temporada_id &&
        atrib.temporadaId &&
        atrib.temporadaId !== contexto.temporada_id &&
        contexto.global !== true
      ) {
        continue;
      }
      for (const pp of atrib.papel.permissoes) {
        capabilities.add(pp.permissao.codigo);
      }
    }

    const delegacoes = await this.prisma.delegacao.findMany({
      where: {
        beneficiarioId: utilizadorId,
        activa: true,
        OR: [{ validUntil: null }, { validUntil: { gte: hoje } }],
      },
      include: {
        permissoes: { include: { permissao: true } },
      },
    });

    for (const del of delegacoes) {
      const scopes = (del.scope as Record<string, unknown>) ?? {};
      if (!scopesMatch(scopes, contexto)) {
        continue;
      }
      for (const dp of del.permissoes) {
        capabilities.add(dp.permissao.codigo);
      }
    }

    return [...capabilities].sort();
  }

  async hasCapability(
    utilizadorId: string,
    required: string,
    contextoHeader?: McfcContexto,
  ): Promise<boolean> {
    const caps = await this.getEffectiveCapabilities(utilizadorId, contextoHeader);
    return caps.includes(required);
  }

  async getPersistedContexto(utilizadorId: string): Promise<McfcContexto> {
    const row = await this.prisma.contextoSessaoUtilizador.findUnique({
      where: { utilizadorId },
    });
    if (!row) {
      const temporada = await this.prisma.temporada.findFirst({
        where: { activa: true },
      });
      return temporada ? { temporada_id: temporada.id } : {};
    }
    return (row.contextoActivo as McfcContexto) ?? {};
  }

  async setPersistedContexto(
    utilizadorId: string,
    contexto: McfcContexto,
  ): Promise<McfcContexto> {
    await this.prisma.contextoSessaoUtilizador.upsert({
      where: { utilizadorId },
      create: {
        utilizadorId,
        contextoActivo: contexto,
      },
      update: {
        contextoActivo: contexto,
      },
    });
    return contexto;
  }
}
