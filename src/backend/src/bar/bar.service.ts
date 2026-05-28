import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { FinanceiroIntegracaoService } from '../financeiro/financeiro-integracao.service';
import { calcularLucroBar } from './bar-lucro';
import { SessaoCreateDto } from './dto/sessao-create.dto';
import { DespesaCreateDto } from './dto/despesa-create.dto';
import { MbwayCreateDto } from './dto/mbway-create.dto';
import { NumerarioCreateDto } from './dto/numerario-create.dto';
import { SessaoFecharDto } from './dto/sessao-fechar.dto';

@Injectable()
export class BarService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly finIntegracao: FinanceiroIntegracaoService,
  ) {}

  async listSessoes(utilizadorId: string) {
    const operador = await this.requireOperador(utilizadorId);
    const rows = await this.prisma.sessaoBar.findMany({
      where: {
        operadores: { some: { operadorBarId: operador.id } },
      },
      include: {
        despesas: { include: { categoria: true } },
        declaracoes: true,
        numerario: true,
        eventoCampo: true,
      },
      orderBy: { abertaEm: 'desc' },
      take: 50,
    });
    return { dados: rows.map((s) => this.toSessaoResumo(s)) };
  }

  async createSessao(utilizadorId: string, dto: SessaoCreateDto) {
    const operador = await this.requireOperador(utilizadorId);
    const fundo = new Prisma.Decimal(dto.fundo_maneio);
    if (fundo.lt(0)) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem: 'fundo_maneio inválido.',
      });
    }

    if (dto.evento_campo_id) {
      await this.prisma.eventoCampo.findUniqueOrThrow({
        where: { id: dto.evento_campo_id },
      });
    }

    const aberta = await this.prisma.sessaoBar.findFirst({
      where: {
        encerrada: false,
        operadores: { some: { operadorBarId: operador.id } },
      },
    });
    if (aberta) {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: 'Já existe uma sessão aberta para este operador.',
      });
    }

    const sessao = await this.prisma.sessaoBar.create({
      data: {
        fundoManeio: fundo,
        eventoCampoId: dto.evento_campo_id ?? null,
        registadoPorId: utilizadorId,
        operadores: {
          create: { operadorBarId: operador.id },
        },
      },
      include: {
        despesas: { include: { categoria: true } },
        declaracoes: { include: { compromissos: true } },
        numerario: true,
        eventoCampo: true,
      },
    });

    return this.toSessaoDetalhe(
      await this.findSessaoForOperadorOrThrow(sessao.id, utilizadorId),
    );
  }

  async getSessaoById(id: string, utilizadorId: string) {
    const sessao = await this.findSessaoForOperadorOrThrow(id, utilizadorId);
    return this.toSessaoDetalhe(sessao);
  }

  async createDespesa(
    sessaoId: string,
    utilizadorId: string,
    dto: DespesaCreateDto,
  ) {
    const sessao = await this.findSessaoAbertaOrThrow(sessaoId, utilizadorId);
    const valor = new Prisma.Decimal(dto.valor);
    if (valor.lte(0)) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem: 'valor deve ser positivo.',
      });
    }

    const categoria = await this.prisma.categoriaDespesaBar.findFirst({
      where: { slug: dto.categoria_slug, activa: true },
    });
    if (!categoria) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: `Categoria ${dto.categoria_slug} não encontrada.`,
      });
    }

    const despesa = await this.prisma.despesaBar.create({
      data: {
        sessaoBarId: sessao.id,
        categoriaId: categoria.id,
        valor,
        descricao: dto.descricao ?? null,
      },
      include: { categoria: true },
    });

    return {
      id: despesa.id,
      categoria_slug: despesa.categoria.slug,
      categoria_nome: despesa.categoria.nome,
      valor: despesa.valor.toFixed(2),
      descricao: despesa.descricao,
    };
  }

  async declararMbway(
    sessaoId: string,
    utilizadorId: string,
    dto: MbwayCreateDto,
  ) {
    const sessao = await this.findSessaoAbertaOrThrow(sessaoId, utilizadorId);
    const operador = await this.requireOperador(utilizadorId);
    const valor = new Prisma.Decimal(dto.valor);
    if (valor.lte(0)) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem: 'valor deve ser positivo.',
      });
    }

    const declaracao = await this.prisma.declaracaoMbway.create({
      data: {
        sessaoBarId: sessao.id,
        operadorBarId: operador.id,
        telemovel: dto.telemovel.trim(),
        valorTotal: valor,
        compromissos: {
          create: { valor },
        },
      },
      include: { compromissos: true },
    });

    await this.recalcularMbwayTotal(sessao.id);

    return {
      id: declaracao.id,
      telemovel: declaracao.telemovel,
      valor: declaracao.valorTotal.toFixed(2),
      compromisso_id: declaracao.compromissos[0]?.id,
    };
  }

  async declararNumerario(
    sessaoId: string,
    utilizadorId: string,
    dto: NumerarioCreateDto,
  ) {
    const sessao = await this.findSessaoAbertaOrThrow(sessaoId, utilizadorId);
    const valor = new Prisma.Decimal(dto.valor);
    if (valor.lt(0)) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem: 'valor inválido.',
      });
    }

    await this.prisma.sessaoBar.update({
      where: { id: sessao.id },
      data: { numerarioCaixa: valor },
    });

    const numerario = await this.prisma.numerarioPendente.upsert({
      where: { sessaoBarId: sessao.id },
      create: {
        sessaoBarId: sessao.id,
        valor,
        estado: 'espera_recolha',
      },
      update: { valor },
    });

    return {
      id: numerario.id,
      valor: numerario.valor.toFixed(2),
      estado: numerario.estado,
    };
  }

  async fecharSessao(
    sessaoId: string,
    utilizadorId: string,
    dto: SessaoFecharDto,
  ) {
    const operador = await this.requireOperador(utilizadorId);
    if (!operador.veterano) {
      throw new ForbiddenException({
        codigo: 'FORBIDDEN',
        mensagem: 'Apenas operadores veteranos podem fechar sessões.',
      });
    }

    const sessao = await this.findSessaoAbertaOrThrow(sessaoId, utilizadorId);
    const numerarioCaixa = new Prisma.Decimal(dto.numerario_caixa);
    if (numerarioCaixa.lt(0)) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem: 'numerario_caixa inválido.',
      });
    }

    const fundoManeio = dto.ajuste_fundo_maneio
      ? new Prisma.Decimal(dto.ajuste_fundo_maneio)
      : sessao.fundoManeio;

    const despesasTotal = sessao.despesas.reduce(
      (acc, d) => acc.add(d.valor),
      new Prisma.Decimal(0),
    );
    const mbwayTotal =
      sessao.mbwayDeclaradoTotal ?? new Prisma.Decimal(0);

    const lucro = calcularLucroBar({
      numerarioCaixa,
      mbwayTotal,
      fundoManeio,
      despesasTotal,
    });

    const fechada = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.sessaoBar.update({
        where: { id: sessao.id },
        data: {
          encerrada: true,
          fechadaEm: new Date(),
          numerarioCaixa,
          fundoManeio,
          mbwayDeclaradoTotal: mbwayTotal,
          lucro,
          responsavelId: utilizadorId,
        },
        include: {
          despesas: { include: { categoria: true } },
          declaracoes: { include: { compromissos: true } },
          numerario: true,
          eventoCampo: true,
        },
      });

      const numerario = await tx.numerarioPendente.upsert({
        where: { sessaoBarId: sessao.id },
        create: {
          sessaoBarId: sessao.id,
          valor: numerarioCaixa,
          estado: 'espera_recolha',
        },
        update: { valor: numerarioCaixa },
      });

      return { sessao: updated, numerarioId: numerario.id };
    });

    const compromissos = fechada.sessao.declaracoes.flatMap((d) => d.compromissos);
    await this.finIntegracao.onSessaoBarFechada({
      sessaoBarId: sessao.id,
      numerarioId: fechada.numerarioId,
      numerarioValor: numerarioCaixa,
      lucro,
      temporadaId: fechada.sessao.eventoCampo?.temporadaId,
      registadoPorId: utilizadorId,
      compromissos: compromissos.map((c) => ({
        id: c.id,
        valor: c.valor,
      })),
    });

    return this.toSessaoDetalhe(fechada.sessao);
  }

  private async recalcularMbwayTotal(sessaoId: string) {
    const agg = await this.prisma.declaracaoMbway.aggregate({
      where: { sessaoBarId: sessaoId },
      _sum: { valorTotal: true },
    });
    await this.prisma.sessaoBar.update({
      where: { id: sessaoId },
      data: {
        mbwayDeclaradoTotal: agg._sum.valorTotal ?? new Prisma.Decimal(0),
      },
    });
  }

  private async requireOperador(utilizadorId: string) {
    const operador = await this.prisma.operadorBar.findFirst({
      where: { utilizadorId, activo: true },
    });
    if (!operador) {
      throw new ForbiddenException({
        codigo: 'FORBIDDEN',
        mensagem: 'Utilizador não pertence ao pool de operadores do bar.',
      });
    }
    return operador;
  }

  private async findSessaoForOperadorOrThrow(
    sessaoId: string,
    utilizadorId: string,
  ) {
    const operador = await this.requireOperador(utilizadorId);
    const sessao = await this.prisma.sessaoBar.findFirst({
      where: {
        id: sessaoId,
        operadores: { some: { operadorBarId: operador.id } },
      },
      include: {
        despesas: { include: { categoria: true } },
        declaracoes: { include: { compromissos: true } },
        numerario: true,
        eventoCampo: true,
      },
    });
    if (!sessao) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Sessão de bar não encontrada.',
      });
    }
    return sessao;
  }

  private async findSessaoAbertaOrThrow(sessaoId: string, utilizadorId: string) {
    const sessao = await this.findSessaoForOperadorOrThrow(sessaoId, utilizadorId);
    if (sessao.encerrada) {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: 'Sessão já encerrada.',
      });
    }
    return sessao;
  }

  private toSessaoResumo(
    s: Prisma.SessaoBarGetPayload<{
      include: {
        despesas: true;
        declaracoes: true;
        numerario: true;
        eventoCampo: true;
      };
    }>,
  ) {
    const despesasTotal = s.despesas.reduce(
      (acc, d) => acc.add(d.valor),
      new Prisma.Decimal(0),
    );
    const mbway = s.mbwayDeclaradoTotal ?? new Prisma.Decimal(0);
    const numerario = s.numerarioCaixa ?? new Prisma.Decimal(0);
    const receitaEstimada = numerario.add(mbway);

    return {
      id: s.id,
      estado: s.encerrada
        ? s.numerario?.estado === 'reconciliado'
          ? 'conciliada'
          : 'fechada'
        : 'aberta',
      aberta_em: s.abertaEm.toISOString(),
      fechada_em: s.fechadaEm?.toISOString() ?? null,
      fundo_maneio: s.fundoManeio.toFixed(2),
      receita_estimada: receitaEstimada.toFixed(2),
      total_despesas: despesasTotal.toFixed(2),
      lucro: s.lucro?.toFixed(2) ?? null,
      evento_campo_id: s.eventoCampoId,
    };
  }

  private toSessaoDetalhe(
    s: Prisma.SessaoBarGetPayload<{
      include: {
        despesas: { include: { categoria: true } };
        declaracoes: { include: { compromissos: true } };
        numerario: true;
        eventoCampo: true;
      };
    }>,
  ) {
    const resumo = this.toSessaoResumo(s);
    return {
      ...resumo,
      numerario_caixa: s.numerarioCaixa?.toFixed(2) ?? null,
      mbway_declarado_total: s.mbwayDeclaradoTotal?.toFixed(2) ?? '0.00',
      despesas: s.despesas.map((d) => ({
        id: d.id,
        categoria_slug: d.categoria.slug,
        categoria_nome: d.categoria.nome,
        valor: d.valor.toFixed(2),
        descricao: d.descricao,
      })),
      declaracoes_mbway: s.declaracoes.map((d) => ({
        id: d.id,
        telemovel: d.telemovel,
        valor: d.valorTotal.toFixed(2),
        compromissos: d.compromissos.map((c) => ({
          id: c.id,
          valor: c.valor.toFixed(2),
          estado: c.estado,
        })),
      })),
      numerario: s.numerario
        ? {
            id: s.numerario.id,
            valor: s.numerario.valor.toFixed(2),
            estado: s.numerario.estado,
          }
        : null,
    };
  }
}
