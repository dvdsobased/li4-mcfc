import { Injectable } from '@nestjs/common';
import {
  EstadoEntregaPD,
  EstadoPagamento,
  OrigemConciliacao,
  OrigemLancamento,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const CATEGORIA_QUOTAS_ID = '88888888-8888-4888-8888-888888888881';
const CATEGORIA_BAR_RECEITA_ID = '88888888-8888-4888-8888-888888888888';
const CENTRO_CLUBE_ID = '88888888-8888-4888-8888-888888888882';
const CENTRO_BAR_ID = '88888888-8888-4888-8888-888888888889';
const ESTADO_PENDENTE_ID = '88888888-8888-4888-8888-888888888883';

@Injectable()
export class FinanceiroIntegracaoService {
  constructor(private readonly prisma: PrismaService) {}

  async onPagamentoValidado(pagamentoId: string, responsavelId: string) {
    const pagamento = await this.prisma.pagamento.findUnique({
      where: { id: pagamentoId },
      include: { pagador: true },
    });
    if (!pagamento || pagamento.estado !== EstadoPagamento.validado) {
      return;
    }

    const existente = await this.prisma.lancamentoFinanceiro.findFirst({
      where: {
        origemTipo: OrigemLancamento.pagamento,
        origemId: pagamentoId,
      },
    });
    if (existente) {
      return;
    }

    const conta = await this.ensureContaSocio(pagamento.pagadorPessoaId);

    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);

    await this.prisma.lancamentoFinanceiro.create({
      data: {
        temporadaId: pagamento.temporadaId,
        categoriaId: CATEGORIA_QUOTAS_ID,
        centroCustoId: CENTRO_CLUBE_ID,
        contaCorrenteId: conta.id,
        estadoCicloId: ESTADO_PENDENTE_ID,
        montante: pagamento.valor,
        sentido: 'receita',
        dataMovimento: hoje,
        dataImputacao: hoje,
        descricao: `Pagamento ${pagamento.periodoReferencia ?? pagamento.id}`,
        comprovativoUrl: pagamento.comprovativoUrl,
        origemTipo: OrigemLancamento.pagamento,
        origemId: pagamentoId,
        responsavelId,
        registadoPorId: responsavelId,
      },
    });
  }

  async onSessaoBarFechada(params: {
    sessaoBarId: string;
    numerarioId: string;
    numerarioValor: Prisma.Decimal;
    lucro: Prisma.Decimal;
    temporadaId?: string | null;
    registadoPorId: string;
    compromissos: ReadonlyArray<{ id: string; valor: Prisma.Decimal }>;
  }) {
    const existenteNum = await this.prisma.itemConciliacao.findFirst({
      where: {
        origemTipo: OrigemConciliacao.numerario_bar,
        origemId: params.numerarioId,
      },
    });
    if (!existenteNum) {
      await this.prisma.itemConciliacao.create({
        data: {
          origemTipo: OrigemConciliacao.numerario_bar,
          origemId: params.numerarioId,
          valor: params.numerarioValor,
          estado: 'pendente',
        },
      });
    }

    for (const compromisso of params.compromissos) {
      const existenteMb = await this.prisma.itemConciliacao.findFirst({
        where: {
          origemTipo: OrigemConciliacao.compromisso_mbway_bar,
          origemId: compromisso.id,
        },
      });
      if (!existenteMb) {
        await this.prisma.itemConciliacao.create({
          data: {
            origemTipo: OrigemConciliacao.compromisso_mbway_bar,
            origemId: compromisso.id,
            valor: compromisso.valor,
            estado: 'pendente',
          },
        });
      }
    }

    if (!params.temporadaId || params.lucro.lte(0)) {
      return;
    }

    const existenteLanc = await this.prisma.lancamentoFinanceiro.findFirst({
      where: {
        origemTipo: OrigemLancamento.sessao_bar,
        origemId: params.sessaoBarId,
      },
    });
    if (existenteLanc) {
      return;
    }

    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);

    await this.prisma.lancamentoFinanceiro.create({
      data: {
        temporadaId: params.temporadaId,
        categoriaId: CATEGORIA_BAR_RECEITA_ID,
        centroCustoId: CENTRO_BAR_ID,
        estadoCicloId: ESTADO_PENDENTE_ID,
        montante: params.lucro,
        sentido: 'receita',
        dataMovimento: hoje,
        dataImputacao: hoje,
        descricao: `Lucro sessão bar ${params.sessaoBarId}`,
        origemTipo: OrigemLancamento.sessao_bar,
        origemId: params.sessaoBarId,
        registadoPorId: params.registadoPorId,
      },
    });
  }

  async onEntregaFechada(entregaId: string) {
    const entrega = await this.prisma.entregaPD.findUnique({
      where: { id: entregaId },
    });
    if (!entrega || entrega.estado !== EstadoEntregaPD.entregue) {
      return;
    }

    const existente = await this.prisma.itemConciliacao.findFirst({
      where: {
        origemTipo: OrigemConciliacao.entrega_pd,
        origemId: entregaId,
      },
    });
    if (existente) {
      return;
    }

    await this.prisma.itemConciliacao.create({
      data: {
        origemTipo: OrigemConciliacao.entrega_pd,
        origemId: entregaId,
        valor: entrega.total,
        estado: 'pendente',
      },
    });
  }

  private async ensureContaSocio(pessoaId: string) {
    const existente = await this.prisma.contaCorrente.findUnique({
      where: { pessoaId },
    });
    if (existente) {
      return existente;
    }

    return this.prisma.contaCorrente.create({
      data: {
        pessoaId,
        tipoRegime: 'socio',
        activa: true,
      },
    });
  }
}
