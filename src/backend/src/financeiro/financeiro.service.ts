import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  EstadoConciliacao,
  EstadoEntregaPD,
  EstadoExportacaoToc,
  EstadoPagamento,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { McfcContexto } from '../common/types/api-envelope';
import { LancamentoCreateDto } from './dto/lancamento-create.dto';
import { LancamentosListQueryDto } from './dto/lancamentos-list-query.dto';
import { ConciliacaoListQueryDto } from './dto/conciliacao-list-query.dto';
import { ExportacaoTocCreateDto } from './dto/exportacao-toc-create.dto';
import { LembreteDevedorDto } from './dto/lembrete-devedor.dto';
import { ReconciliarItemDto } from './dto/reconciliar-item.dto';
import {
  calcularSaldoConta,
  validarCoerenciaSentidoCategoria,
  validarMontantePositivo,
} from './financeiro-saldo';
import { FinanceiroExportService } from './financeiro-export.service';

const ESTADO_CONFIRMADO_ID = '88888888-8888-4888-8888-888888888884';

@Injectable()
export class FinanceiroService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly exportService: FinanceiroExportService,
  ) {}

  async listContasCorrentes() {
    const rows = await this.prisma.contaCorrente.findMany({
      include: {
        pessoa: true,
        lancamentos: { include: { estadoCiclo: true } },
      },
      orderBy: { pessoa: { nome: 'asc' } },
    });

    return {
      dados: rows.map((c) => ({
        id: c.id,
        pessoa_id: c.pessoaId,
        pessoa_nome: c.pessoa.nome,
        tipo_regime: c.tipoRegime,
        activa: c.activa,
        saldo: calcularSaldoConta(
          c.lancamentos.map((l) => ({
            montante: l.montante,
            sentido: l.sentido,
            estadoCicloSlug: l.estadoCiclo.slug,
          })),
        ).toFixed(2),
      })),
    };
  }

  async getContaCorrenteById(id: string) {
    const conta = await this.prisma.contaCorrente.findUnique({
      where: { id },
      include: {
        pessoa: true,
        lancamentos: {
          include: { categoria: true, centroCusto: true, estadoCiclo: true },
          orderBy: { dataMovimento: 'desc' },
        },
      },
    });
    if (!conta) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Conta corrente não encontrada.',
      });
    }

    const saldo = calcularSaldoConta(
      conta.lancamentos.map((l) => ({
        montante: l.montante,
        sentido: l.sentido,
        estadoCicloSlug: l.estadoCiclo.slug,
      })),
    );

    return {
      id: conta.id,
      pessoa_id: conta.pessoaId,
      pessoa_nome: conta.pessoa.nome,
      tipo_regime: conta.tipoRegime,
      activa: conta.activa,
      saldo: saldo.toFixed(2),
      lancamentos: conta.lancamentos.map((l) => this.toLancamentoResponse(l)),
    };
  }

  async listLancamentos(
    query: LancamentosListQueryDto,
    contexto: McfcContexto,
  ) {
    const temporadaId = query.temporada_id ?? contexto.temporada_id;
    const where: Prisma.LancamentoFinanceiroWhereInput = {};
    if (temporadaId) {
      where.temporadaId = temporadaId;
    }
    if (query.estado_ciclo_id) {
      where.estadoCicloId = query.estado_ciclo_id;
    }

    const rows = await this.prisma.lancamentoFinanceiro.findMany({
      where,
      include: { categoria: true, centroCusto: true, estadoCiclo: true },
      orderBy: { dataMovimento: 'desc' },
    });

    return { dados: rows.map((l) => this.toLancamentoResponse(l)) };
  }

  async createLancamento(
    dto: LancamentoCreateDto,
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

    const montante = new Prisma.Decimal(dto.valor);
    validarMontantePositivo(montante);

    const categoria = await this.prisma.categoriaFinanceira.findUniqueOrThrow({
      where: { id: dto.categoria_id },
    });
    validarCoerenciaSentidoCategoria(dto.sentido, categoria.tipo);

    const pendente = await this.prisma.estadoCicloPagamento.findFirst({
      where: { slug: 'pendente' },
    });
    if (!pendente) {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: 'Catálogo estado_ciclo pendente em falta.',
      });
    }

    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);
    const dataMovimento = dto.data_movimento
      ? parseDateOnly(dto.data_movimento)
      : hoje;
    const dataImputacao = dto.data_imputacao
      ? parseDateOnly(dto.data_imputacao)
      : dataMovimento;

    const created = await this.prisma.lancamentoFinanceiro.create({
      data: {
        temporadaId,
        categoriaId: dto.categoria_id,
        centroCustoId: dto.centro_custo_id,
        contaCorrenteId: dto.conta_corrente_id ?? null,
        estadoCicloId: pendente.id,
        montante,
        sentido: dto.sentido,
        dataMovimento,
        dataImputacao,
        descricao: dto.descricao ?? null,
        origemTipo: 'manual',
        registadoPorId,
      },
      include: { categoria: true, centroCusto: true, estadoCiclo: true },
    });

    return this.toLancamentoResponse(created);
  }

  async validarLancamento(id: string, responsavelId: string) {
    const row = await this.findLancamentoOrThrow(id);
    if (row.estadoCiclo.slug !== 'pendente') {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: `Lançamento em estado ${row.estadoCiclo.slug}; não pode validar.`,
      });
    }

    const updated = await this.prisma.lancamentoFinanceiro.update({
      where: { id },
      data: {
        estadoCicloId: ESTADO_CONFIRMADO_ID,
        responsavelId,
      },
      include: { categoria: true, centroCusto: true, estadoCiclo: true },
    });

    return this.toLancamentoResponse(updated);
  }

  async listItensConciliacao(query: ConciliacaoListQueryDto) {
    const where: Prisma.ItemConciliacaoWhereInput = {};
    if (query.estado) {
      where.estado = query.estado;
    }

    const rows = await this.prisma.itemConciliacao.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const enriched = await Promise.all(
      rows.map(async (item) => ({
        ...this.toConciliacaoResponse(item),
        rotulo_origem: await this.rotuloOrigem(item.origemTipo, item.origemId),
      })),
    );

    return enriched;
  }

  async reconciliarItem(
    id: string,
    tesoureiroId: string,
    dto: ReconciliarItemDto,
  ) {
    const item = await this.prisma.itemConciliacao.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Item de conciliação não encontrado.',
      });
    }
    if (item.estado === EstadoConciliacao.reconciliado) {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: 'Item já reconciliado.',
      });
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const conciliado = await tx.itemConciliacao.update({
        where: { id },
        data: {
          estado: EstadoConciliacao.reconciliado,
          tesoureiroId,
          notaDivergencia: dto.nota_divergencia ?? null,
          conciliadoEm: new Date(),
        },
      });

      if (item.origemTipo === 'entrega_pd') {
        await tx.entregaPD.update({
          where: { id: item.origemId },
          data: {
            estado: EstadoEntregaPD.recebida_tesoureiro,
            dataConfirmacaoTesoureiro: new Date(),
          },
        });

        const links = await tx.entregaPDPagamento.findMany({
          where: { entregaPdId: item.origemId },
        });
        if (links.length > 0) {
          await tx.pagamento.updateMany({
            where: { id: { in: links.map((l) => l.pagamentoId) } },
            data: { estado: EstadoPagamento.recebido_tesoureiro },
          });
        }

        const confirmado = await tx.estadoCicloPagamento.findFirst({
          where: { slug: 'confirmado' },
        });
        if (confirmado) {
          await tx.lancamentoFinanceiro.updateMany({
            where: {
              origemTipo: 'pagamento',
              origemId: { in: links.map((l) => l.pagamentoId) },
            },
            data: {
              estadoCicloId: confirmado.id,
              responsavelId: tesoureiroId,
            },
          });
        }
      }

      return conciliado;
    });

    return {
      ...this.toConciliacaoResponse(updated),
      rotulo_origem: await this.rotuloOrigem(
        updated.origemTipo,
        updated.origemId,
      ),
    };
  }

  async exportarToc(
    dto: ExportacaoTocCreateDto,
    criadoPorId: string,
    contexto: McfcContexto,
  ) {
    const temporadaId = dto.temporada_id ?? contexto.temporada_id;
    if (!temporadaId) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem: 'temporada_id em falta.',
      });
    }

    const temporada = await this.prisma.temporada.findUniqueOrThrow({
      where: { id: temporadaId },
    });

    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);
    const periodoInicio = dto.periodo_inicio
      ? parseDateOnly(dto.periodo_inicio)
      : new Date(temporada.dataInicio);
    const periodoFim = dto.periodo_fim
      ? parseDateOnly(dto.periodo_fim)
      : hoje;

    const exportacao = await this.prisma.exportacaoToc.create({
      data: {
        temporadaId,
        periodoInicio,
        periodoFim,
        criadoPorId,
        estado: EstadoExportacaoToc.pendente,
      },
    });

    const confirmado = await this.prisma.estadoCicloPagamento.findFirst({
      where: { slug: 'confirmado' },
    });
    if (!confirmado) {
      throw new ConflictException({
        codigo: 'CONFLICT',
        mensagem: 'Estado confirmado em falta no seed.',
      });
    }

    const lancamentos = await this.prisma.lancamentoFinanceiro.findMany({
      where: {
        temporadaId,
        estadoCicloId: confirmado.id,
        dataImputacao: { gte: periodoInicio, lte: periodoFim },
      },
      include: { categoria: true, centroCusto: true, estadoCiclo: true },
      orderBy: { dataImputacao: 'asc' },
    });

    const url = this.exportService.gerarCsv(
      exportacao.id,
      temporada.nome,
      lancamentos.map((l) => ({
        dataMovimento: l.dataMovimento,
        dataImputacao: l.dataImputacao,
        categoriaCodigo: l.categoria.codigo,
        centroCustoSlug: l.centroCusto.slug,
        contaCorrenteId: l.contaCorrenteId,
        sentido: l.sentido,
        montante: l.montante,
        descricao: l.descricao,
        origemTipo: l.origemTipo,
        origemId: l.origemId,
        estadoCicloSlug: l.estadoCiclo.slug,
      })),
    );

    const concluida = await this.prisma.exportacaoToc.update({
      where: { id: exportacao.id },
      data: {
        ficheiroTabularUrl: url,
        estado: EstadoExportacaoToc.concluida,
      },
    });

    return {
      id: concluida.id,
      ficheiro_tabular_url: concluida.ficheiroTabularUrl,
      estado: concluida.estado,
      linhas: lancamentos.length,
    };
  }

  async enviarLembrete(dto: LembreteDevedorDto, enviadoPorId: string) {
    const conta = await this.prisma.contaCorrente.findUnique({
      where: { id: dto.conta_corrente_id },
      include: {
        pessoa: true,
        lancamentos: { include: { estadoCiclo: true } },
      },
    });
    if (!conta) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Conta corrente não encontrada.',
      });
    }

    const saldo = calcularSaldoConta(
      conta.lancamentos.map((l) => ({
        montante: l.montante,
        sentido: l.sentido,
        estadoCicloSlug: l.estadoCiclo.slug,
      })),
    );

    const mensagem =
      saldo.lt(0)
        ? `Olá ${conta.pessoa.nome}, registo saldo em dívida de ${saldo.abs().toFixed(2)} € na conta corrente MCFC.`
        : `Olá ${conta.pessoa.nome}, a sua conta corrente MCFC está regularizada (saldo ${saldo.toFixed(2)} €).`;

    const registo = await this.prisma.lembreteDevedor.create({
      data: {
        contaCorrenteId: conta.id,
        previewApenas: dto.preview_apenas ?? false,
        mensagem,
        enviadoPorId,
      },
    });

    if (dto.preview_apenas) {
      return { preview: true, mensagem, id: registo.id };
    }

    return { preview: false, mensagem, id: registo.id, enviado: true };
  }

  private async rotuloOrigem(origemTipo: string, origemId: string) {
    if (origemTipo === 'entrega_pd') {
      const entrega = await this.prisma.entregaPD.findUnique({
        where: { id: origemId },
      });
      return entrega
        ? `PD — Entrega ${entrega.identificador}`
        : `Entrega ${origemId}`;
    }
    if (
      origemTipo === 'numerario_bar' ||
      origemTipo === 'compromisso_mbway_bar'
    ) {
      return `Bar — ${origemId}`;
    }
    return `${origemTipo} ${origemId}`;
  }

  private async findLancamentoOrThrow(id: string) {
    const row = await this.prisma.lancamentoFinanceiro.findUnique({
      where: { id },
      include: { categoria: true, centroCusto: true, estadoCiclo: true },
    });
    if (!row) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Lançamento não encontrado.',
      });
    }
    return row;
  }

  private toLancamentoResponse(
    l: Prisma.LancamentoFinanceiroGetPayload<{
      include: {
        categoria: true;
        centroCusto: true;
        estadoCiclo: true;
      };
    }>,
  ) {
    return {
      id: l.id,
      valor: l.montante.toFixed(2),
      montante: l.montante.toFixed(2),
      sentido: l.sentido,
      categoria_id: l.categoriaId,
      categoria_codigo: l.categoria.codigo,
      centro_custo_id: l.centroCustoId,
      centro_custo_slug: l.centroCusto.slug,
      conta_corrente_id: l.contaCorrenteId,
      estado_ciclo: l.estadoCiclo.slug,
      data_movimento: l.dataMovimento.toISOString().slice(0, 10),
      data_imputacao: l.dataImputacao.toISOString().slice(0, 10),
      descricao: l.descricao,
      origem_tipo: l.origemTipo,
      origem_id: l.origemId,
    };
  }

  /** UC-FIN-06 — relatório consolidado para Assembleia Geral (implementação académica). */
  async gerarRelatorioAg(query: { desde?: string; ate?: string }) {
    const hoje = new Date();
    hoje.setUTCHours(23, 59, 59, 999);
    const inicioAno = new Date(Date.UTC(hoje.getUTCFullYear(), 0, 1));
    const desde = query.desde ? parseDateOnly(query.desde) : inicioAno;
    const ate = query.ate ? parseDateOnly(query.ate) : hoje;
    ate.setUTCHours(23, 59, 59, 999);

    const lancamentos = await this.prisma.lancamentoFinanceiro.findMany({
      where: {
        dataImputacao: { gte: desde, lte: ate },
        estadoCiclo: { slug: 'confirmado' },
      },
      include: { categoria: true },
    });

    let receitas = 0;
    let despesas = 0;
    const porCategoria = new Map<string, { codigo: string; nome: string; receitas: number; despesas: number }>();

    for (const l of lancamentos) {
      const valor = Number(l.montante);
      const key = l.categoriaId;
      const bucket = porCategoria.get(key) ?? {
        codigo: l.categoria.codigo,
        nome: l.categoria.nome,
        receitas: 0,
        despesas: 0,
      };
      if (l.sentido === 'receita') {
        receitas += valor;
        bucket.receitas += valor;
      } else {
        despesas += valor;
        bucket.despesas += valor;
      }
      porCategoria.set(key, bucket);
    }

    const eventosCampo = await this.prisma.eventoCampo.count({
      where: {
        dataHora: { gte: desde, lte: ate },
      },
    });

    const inscricoesActivas = await this.prisma.inscricaoFpf.count({
      where: { estado: 'regularizada' },
    });

    return {
      periodo: {
        desde: desde.toISOString().slice(0, 10),
        ate: ate.toISOString().slice(0, 10),
      },
      resumo_financeiro: {
        receitas_total: receitas.toFixed(2),
        despesas_total: despesas.toFixed(2),
        saldo: (receitas - despesas).toFixed(2),
        lancamentos_confirmados: lancamentos.length,
      },
      por_categoria: [...porCategoria.values()].sort((a, b) =>
        a.codigo.localeCompare(b.codigo),
      ),
      actividade_desportiva: {
        eventos_campo: eventosCampo,
        inscricoes_fpf_regularizadas: inscricoesActivas,
      },
      declaracao_academica:
        'Relatório gerado para demonstração LI4; não substitui documento oficial de AG nem certificação contabilística.',
    };
  }

  private toConciliacaoResponse(item: {
    id: string;
    origemTipo: string;
    origemId: string;
    estado: string;
    valor: Prisma.Decimal;
    notaDivergencia: string | null;
    conciliadoEm: Date | null;
  }) {
    return {
      id: item.id,
      origem_tipo: item.origemTipo,
      origem_id: item.origemId,
      estado: item.estado,
      valor: item.valor.toFixed(2),
      nota_divergencia: item.notaDivergencia,
      conciliado_em: item.conciliadoEm?.toISOString() ?? null,
    };
  }
}

function parseDateOnly(iso: string): Date {
  const d = new Date(iso);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}
