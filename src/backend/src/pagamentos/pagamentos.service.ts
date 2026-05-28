import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import {
  EstadoEntregaPD,
  EstadoPagamento,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { McfcContexto } from '../common/types/api-envelope';
import { PagamentosListQueryDto } from './dto/pagamentos-list-query.dto';
import { PagamentoCreateDto } from './dto/pagamento-create.dto';
import { EntregaCreateDto } from './dto/entrega-create.dto';
import { FinanceiroIntegracaoService } from '../financeiro/financeiro-integracao.service';

export type PagamentoResponse = {
  id: string;
  estado: EstadoPagamento;
  valor: string;
  canal: string;
  comprovativo_url: string | null;
  periodo_referencia: string | null;
  motivo_rejeicao: string | null;
  contexto_pagamento_id: string;
  pagador: { id: string; nome: string };
};

export type EntregaResponse = {
  id: string;
  identificador: string;
  estado: EstadoEntregaPD;
  total: string;
  data_fecho: string | null;
  pd_utilizador_id: string;
  pagamento_ids: string[];
};

@Injectable()
export class PagamentosService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional()
    private readonly financeiroIntegracao?: FinanceiroIntegracaoService,
  ) {}

  async listContextos() {
    const rows = await this.prisma.contextoPagamento.findMany({
      where: { activo: true },
      orderBy: { slug: 'asc' },
    });
    return rows.map((c) => ({
      id: c.id,
      slug: c.slug,
      nome: c.descricao,
    }));
  }

  async listPagamentos(
    utilizadorId: string,
    query: PagamentosListQueryDto,
    contexto: McfcContexto,
  ) {
    const where: Prisma.PagamentoWhereInput = {};

    const temporadaId = query.temporada_id ?? contexto.temporada_id;
    if (temporadaId) {
      where.temporadaId = temporadaId;
    }

    const contextoPagamentoId =
      query.contexto_pagamento_id ?? contexto.contexto_pagamento_id;
    if (contextoPagamentoId) {
      where.contextoPagamentoId = contextoPagamentoId;
    }

    if (query.estado) {
      where.estado = query.estado;
    }

    const pdOnly = await this.isPdOnlyViewer(utilizadorId);
    if (pdOnly) {
      where.pdUtilizadorId = utilizadorId;
    }

    const socioPessoaId = await this.socioPessoaIdIfOnly(utilizadorId);
    if (socioPessoaId) {
      where.pagadorPessoaId = socioPessoaId;
    }

    const rows = await this.prisma.pagamento.findMany({
      where,
      include: { pagador: true },
      orderBy: { createdAt: 'desc' },
    });

    return { dados: rows.map((p) => this.toResponse(p)) };
  }

  /** UC-PAG-04 / RF-PAG-49 — semáforo de quotas por atleta do plantel (leitura). */
  async getQuotasEscalaoDashboard(contexto: McfcContexto) {
    const temporadaId = contexto.temporada_id;
    const escalaoId = contexto.escalao_id;
    if (!temporadaId || !escalaoId) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem: 'escalao_id e temporada_id obrigatórios no contexto activo.',
      });
    }

    const ctxPag = await this.prisma.contextoPagamento.findFirst({
      where: { slug: 'quotas-socios', activo: true },
    });
    if (!ctxPag) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Contexto de quotas não configurado.',
      });
    }

    const plantel = await this.prisma.plantel.findUnique({
      where: {
        escalaoId_temporadaId: { escalaoId, temporadaId },
      },
      include: {
        escalao: true,
        atletas: {
          include: { atleta: { include: { pessoa: true } } },
        },
      },
    });
    if (!plantel) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Plantel não encontrado para o escalão activo.',
      });
    }

    const pessoaIds = plantel.atletas.map((pa) => pa.atleta.pessoaId);
    const pagamentos = await this.prisma.pagamento.findMany({
      where: {
        temporadaId,
        contextoPagamentoId: ctxPag.id,
        pagadorPessoaId: { in: pessoaIds },
      },
      orderBy: { createdAt: 'desc' },
    });

    const latestByPessoa = new Map<string, (typeof pagamentos)[number]>();
    for (const p of pagamentos) {
      if (!latestByPessoa.has(p.pagadorPessoaId)) {
        latestByPessoa.set(p.pagadorPessoaId, p);
      }
    }

    const linhas = plantel.atletas.map((pa) => {
      const pag = latestByPessoa.get(pa.atleta.pessoaId);
      let semaforo: 'em_dia' | 'pendente' | 'atraso' = 'atraso';
      if (pag) {
        if (
          pag.estado === EstadoPagamento.validado ||
          pag.estado === EstadoPagamento.recebido_tesoureiro
        ) {
          semaforo = 'em_dia';
        } else if (
          pag.estado === EstadoPagamento.aguarda_validacao ||
          pag.estado === EstadoPagamento.entregue
        ) {
          semaforo = 'pendente';
        }
      }
      return {
        atleta_id: pa.atletaId,
        pessoa_id: pa.atleta.pessoaId,
        nome: pa.atleta.pessoa.nome,
        semaforo,
        ultimo_estado: pag?.estado ?? null,
        ultimo_valor: pag ? pag.valor.toString() : null,
      };
    });

    return {
      escalao_id: escalaoId,
      escalao_nome: plantel.escalao.nomeSubN,
      contexto: ctxPag.descricao,
      linhas,
    };
  }

  async getPagamentoById(id: string, utilizadorId: string) {
    const row = await this.findPagamentoOrThrow(id);
    await this.assertPagamentoAccess(row, utilizadorId);
    return this.toResponse(row);
  }

  async createPagamento(
    dto: PagamentoCreateDto,
    registadoPorId: string,
    contexto: McfcContexto,
  ) {
    const temporadaId = contexto.temporada_id;
    if (!temporadaId) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem: 'temporada_id em falta no contexto activo.',
      });
    }

    const socioPessoaId = await this.socioPessoaIdIfOnly(registadoPorId);
    if (socioPessoaId && dto.pagador_pessoa_id !== socioPessoaId) {
      throw new ForbiddenException({
        codigo: 'FORBIDDEN',
        mensagem: 'Sócio só pode registar pagamentos em nome próprio.',
      });
    }

    let pdUtilizadorId = dto.pd_utilizador_id ?? null;
    if (!pdUtilizadorId) {
      const pdPrincipal = await this.prisma.contextoPagamentoPD.findFirst({
        where: {
          contextoPagamentoId: dto.contexto_pagamento_id,
          activo: true,
          principal: true,
        },
      });
      pdUtilizadorId = pdPrincipal?.utilizadorId ?? null;
    }

    const isPd = await this.userHasRole(registadoPorId, 'pd_mbway');
    if (isPd && !pdUtilizadorId) {
      pdUtilizadorId = registadoPorId;
    }

    const created = await this.prisma.pagamento.create({
      data: {
        temporadaId,
        contextoPagamentoId: dto.contexto_pagamento_id,
        pagadorPessoaId: dto.pagador_pessoa_id,
        pdUtilizadorId,
        canal: dto.canal,
        valor: dto.valor,
        periodoReferencia: dto.periodo_referencia ?? null,
        registadoPorId,
        estado: EstadoPagamento.aguarda_validacao,
      },
      include: { pagador: true },
    });

    return this.toResponse(created);
  }

  async attachComprovativo(
    id: string,
    comprovativoUrl: string,
    utilizadorId: string,
  ) {
    const row = await this.findPagamentoOrThrow(id);
    await this.assertPagamentoAccess(row, utilizadorId);

    if (row.estado !== EstadoPagamento.aguarda_validacao) {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: 'Comprovativo só pode ser anexado a pagamentos pendentes.',
      });
    }

    const updated = await this.prisma.pagamento.update({
      where: { id },
      data: { comprovativoUrl },
      include: { pagador: true },
    });

    return this.toResponse(updated);
  }

  async validar(id: string, responsavelId: string) {
    const row = await this.findPagamentoOrThrow(id);
    if (row.estado !== EstadoPagamento.aguarda_validacao) {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: `Pagamento em estado ${row.estado}; não pode validar.`,
      });
    }

    const updated = await this.prisma.pagamento.update({
      where: { id },
      data: {
        estado: EstadoPagamento.validado,
        responsavelId,
      },
      include: { pagador: true },
    });

    await this.financeiroIntegracao?.onPagamentoValidado(id, responsavelId);

    return this.toResponse(updated);
  }

  async rejeitar(id: string, responsavelId: string, motivo: string) {
    const row = await this.findPagamentoOrThrow(id);
    if (row.estado !== EstadoPagamento.aguarda_validacao) {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: `Pagamento em estado ${row.estado}; não pode rejeitar.`,
      });
    }

    const updated = await this.prisma.pagamento.update({
      where: { id },
      data: {
        estado: EstadoPagamento.rejeitado,
        motivoRejeicao: motivo,
        responsavelId,
      },
      include: { pagador: true },
    });

    return this.toResponse(updated);
  }

  async listEntregas(utilizadorId: string) {
    const pdOnly = await this.isPdOnlyViewer(utilizadorId);
    const where: Prisma.EntregaPDWhereInput = pdOnly
      ? { pdUtilizadorId: utilizadorId }
      : {};

    const rows = await this.prisma.entregaPD.findMany({
      where,
      include: { pagamentos: true },
      orderBy: { createdAt: 'desc' },
    });

    return rows.map((e) => this.toEntregaResponse(e));
  }

  async createEntrega(dto: EntregaCreateDto, pdUtilizadorId: string) {
    const pagamentos = await this.prisma.pagamento.findMany({
      where: { id: { in: dto.pagamento_ids } },
      include: { entregas: true },
    });

    if (pagamentos.length !== dto.pagamento_ids.length) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Um ou mais pagamentos não encontrados.',
      });
    }

    for (const p of pagamentos) {
      if (p.estado !== EstadoPagamento.validado) {
        throw new ConflictException({
          codigo: 'CONFLICT',
          mensagem: `Pagamento ${p.id} não está validado.`,
        });
      }
      if (p.pdUtilizadorId !== pdUtilizadorId) {
        throw new ForbiddenException({
          codigo: 'FORBIDDEN',
          mensagem: 'Pagamento não pertence a este PD.',
        });
      }
      if (p.entregas.length > 0) {
        throw new ConflictException({
          codigo: 'CONFLICT',
          mensagem: `Pagamento ${p.id} já incluído numa entrega.`,
        });
      }
    }

    const total = pagamentos.reduce(
      (acc, p) => acc.add(p.valor),
      new Prisma.Decimal(0),
    );

    const identificador = this.gerarIdentificadorEntrega();

    const entrega = await this.prisma.$transaction(async (tx) => {
      const created = await tx.entregaPD.create({
        data: {
          pdUtilizadorId,
          identificador,
          total,
          estado: EstadoEntregaPD.aberta,
          pagamentos: {
            create: dto.pagamento_ids.map((pagamentoId) => ({
              pagamentoId,
            })),
          },
        },
        include: { pagamentos: true },
      });

      await tx.pagamento.updateMany({
        where: { id: { in: dto.pagamento_ids } },
        data: { estado: EstadoPagamento.entregue },
      });

      return created;
    });

    return this.toEntregaResponse(entrega);
  }

  async fecharEntrega(id: string, utilizadorId: string) {
    const entrega = await this.prisma.entregaPD.findUnique({
      where: { id },
      include: { pagamentos: true },
    });

    if (!entrega) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Entrega não encontrada.',
      });
    }

    const pdOnly = await this.isPdOnlyViewer(utilizadorId);
    if (pdOnly && entrega.pdUtilizadorId !== utilizadorId) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Entrega não encontrada.',
      });
    }

    if (entrega.estado !== EstadoEntregaPD.aberta) {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: `Entrega em estado ${entrega.estado}; não pode fechar.`,
      });
    }

    const updated = await this.prisma.entregaPD.update({
      where: { id },
      data: {
        estado: EstadoEntregaPD.entregue,
        dataFecho: new Date(),
      },
      include: { pagamentos: true },
    });

    await this.financeiroIntegracao?.onEntregaFechada(id);

    return this.toEntregaResponse(updated);
  }

  private gerarIdentificadorEntrega(): string {
    const now = new Date();
    const y = now.getUTCFullYear();
    const m = String(now.getUTCMonth() + 1).padStart(2, '0');
    const d = String(now.getUTCDate()).padStart(2, '0');
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `ENT-${y}${m}${d}-${suffix}`;
  }

  private async findPagamentoOrThrow(id: string) {
    const row = await this.prisma.pagamento.findUnique({
      where: { id },
      include: { pagador: true },
    });
    if (!row) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Pagamento não encontrado.',
      });
    }
    return row;
  }

  private async assertPagamentoAccess(
    row: Prisma.PagamentoGetPayload<{ include: { pagador: true } }>,
    utilizadorId: string,
  ) {
    const pdOnly = await this.isPdOnlyViewer(utilizadorId);
    if (pdOnly && row.pdUtilizadorId !== utilizadorId) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Pagamento não encontrado.',
      });
    }

    const socioPessoaId = await this.socioPessoaIdIfOnly(utilizadorId);
    if (socioPessoaId && row.pagadorPessoaId !== socioPessoaId) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Pagamento não encontrado.',
      });
    }
  }

  private async isPdOnlyViewer(utilizadorId: string): Promise<boolean> {
    const slugs = await this.userRoleSlugs(utilizadorId);
    const isPd = slugs.has('pd_mbway');
    const isTesoureiroOrPresidente =
      slugs.has('tesoureiro') || slugs.has('presidente');
    return isPd && !isTesoureiroOrPresidente;
  }

  private async socioPessoaIdIfOnly(
    utilizadorId: string,
  ): Promise<string | null> {
    const slugs = await this.userRoleSlugs(utilizadorId);
    const isSocio = slugs.has('socio');
    const hasStaffPag =
      slugs.has('pd_mbway') ||
      slugs.has('tesoureiro') ||
      slugs.has('presidente');
    if (!isSocio || hasStaffPag) {
      return null;
    }

    const user = await this.prisma.utilizador.findUnique({
      where: { id: utilizadorId },
      select: { pessoaId: true },
    });
    return user?.pessoaId ?? null;
  }

  private async userHasRole(
    utilizadorId: string,
    slug: string,
  ): Promise<boolean> {
    const slugs = await this.userRoleSlugs(utilizadorId);
    return slugs.has(slug);
  }

  private async userRoleSlugs(utilizadorId: string): Promise<Set<string>> {
    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);

    const atribuicoes = await this.prisma.atribuicaoPapel.findMany({
      where: {
        utilizadorId,
        dataInicio: { lte: hoje },
        OR: [{ dataFim: null }, { dataFim: { gte: hoje } }],
      },
      include: { papel: true },
    });

    return new Set(atribuicoes.map((a) => a.papel.slug));
  }

  private toResponse(
    row: Prisma.PagamentoGetPayload<{ include: { pagador: true } }>,
  ): PagamentoResponse {
    return {
      id: row.id,
      estado: row.estado,
      valor: row.valor.toString(),
      canal: row.canal,
      comprovativo_url: row.comprovativoUrl,
      periodo_referencia: row.periodoReferencia,
      motivo_rejeicao: row.motivoRejeicao,
      contexto_pagamento_id: row.contextoPagamentoId,
      pagador: { id: row.pagador.id, nome: row.pagador.nome },
    };
  }

  private toEntregaResponse(
    row: Prisma.EntregaPDGetPayload<{ include: { pagamentos: true } }>,
  ): EntregaResponse {
    return {
      id: row.id,
      identificador: row.identificador,
      estado: row.estado,
      total: row.total.toString(),
      data_fecho: row.dataFecho?.toISOString() ?? null,
      pd_utilizador_id: row.pdUtilizadorId,
      pagamento_ids: row.pagamentos.map((l) => l.pagamentoId),
    };
  }
}
