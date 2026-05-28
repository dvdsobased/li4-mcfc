import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../auditoria/audit.service';
import { McfcContexto } from '../common/types/api-envelope';
import { AtribuicaoCreateDto } from './dto/atribuicao-create.dto';

@Injectable()
export class OrganizacaoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listPapeis() {
    const papeis = await this.prisma.papel.findMany({
      where: { activo: true },
      include: {
        permissoes: { include: { permissao: true } },
        _count: { select: { atribuicoes: true } },
      },
      orderBy: { nome: 'asc' },
    });
    return papeis.map((p) => ({
      id: p.id,
      slug: p.slug,
      nome: p.nome,
      capabilities: p.permissoes.map((pp) => pp.permissao.codigo).sort(),
      atribuicoes_activas: p._count.atribuicoes,
    }));
  }

  async listAtribuicoes(temporadaId?: string) {
    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);

    const rows = await this.prisma.atribuicaoPapel.findMany({
      where: {
        ...(temporadaId ? { temporadaId } : {}),
      },
      include: {
        utilizador: { include: { pessoa: true } },
        papel: true,
        area: true,
        temporada: true,
      },
      orderBy: { dataInicio: 'desc' },
    });

    return rows.map((a) => ({
      id: a.id,
      utilizador_id: a.utilizadorId,
      utilizador_email: a.utilizador.email,
      utilizador_nome: a.utilizador.pessoa?.nome ?? a.utilizador.email,
      papel_slug: a.papel.slug,
      papel_nome: a.papel.nome,
      area_id: a.areaId,
      area_nome: a.area?.nome ?? null,
      temporada_id: a.temporadaId,
      temporada_nome: a.temporada?.nome ?? null,
      scopes: a.scopes,
      data_inicio: a.dataInicio.toISOString().slice(0, 10),
      data_fim: a.dataFim?.toISOString().slice(0, 10) ?? null,
      activa: a.dataInicio <= hoje && (!a.dataFim || a.dataFim >= hoje),
    }));
  }

  async createAtribuicao(actorId: string, dto: AtribuicaoCreateDto) {
    const papel = await this.prisma.papel.findUnique({
      where: { slug: dto.papel_slug },
    });
    if (!papel?.activo) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: `Papel ${dto.papel_slug} não encontrado.`,
      });
    }

    const utilizador = await this.prisma.utilizador.findUnique({
      where: { id: dto.utilizador_id },
    });
    if (!utilizador?.activo) {
      throw new BadRequestException({
        codigo: 'BAD_REQUEST',
        mensagem: 'Utilizador inactivo ou inexistente.',
      });
    }

    const scopes: Prisma.InputJsonValue = {
      ...(dto.scopes ?? {}),
      ...(dto.escalao_id ? { escalao_id: dto.escalao_id } : {}),
    };

    const row = await this.prisma.atribuicaoPapel.create({
      data: {
        utilizadorId: dto.utilizador_id,
        papelId: papel.id,
        areaId: dto.area_id,
        temporadaId: dto.temporada_id,
        scopes,
        dataInicio: new Date(dto.data_inicio),
        dataFim: dto.data_fim ? new Date(dto.data_fim) : null,
        justificacao: dto.justificacao,
      },
    });

    await this.audit.emit({
      actorId,
      tipoEvento: 'org.papel.atribuir',
      entidadeAlvo: 'atribuicao_papel',
      idAlvo: row.id,
      temporadaId: dto.temporada_id,
      payload: {
        utilizador_id: dto.utilizador_id,
        papel_slug: dto.papel_slug,
        scopes,
      },
    });

    return {
      id: row.id,
      atribuicao_id: row.id,
      utilizador_id: row.utilizadorId,
      papel_slug: dto.papel_slug,
    };
  }

  async revogarAtribuicao(actorId: string, id: string) {
    const row = await this.prisma.atribuicaoPapel.findUnique({ where: { id } });
    if (!row) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Atribuição não encontrada.',
      });
    }

    const hoje = new Date();
    hoje.setUTCHours(0, 0, 0, 0);

    const updated = await this.prisma.atribuicaoPapel.update({
      where: { id },
      data: { dataFim: hoje },
    });

    await this.audit.emit({
      actorId,
      tipoEvento: 'org.papel.revogar',
      entidadeAlvo: 'atribuicao_papel',
      idAlvo: id,
      temporadaId: row.temporadaId ?? undefined,
      payload: { utilizador_id: row.utilizadorId },
    });

    return { id: updated.id, revogada_em: hoje.toISOString().slice(0, 10) };
  }

  async visaoGlobal(contexto: McfcContexto) {
    const temporadaId = contexto.temporada_id;
    if (!temporadaId) {
      throw new BadRequestException({
        codigo: 'BAD_REQUEST',
        mensagem: 'temporada_id em falta no contexto.',
      });
    }

    const temporada = await this.prisma.temporada.findUniqueOrThrow({
      where: { id: temporadaId },
    });

    const [
      atletasActivos,
      pagamentosValidados,
      pagamentosPendentes,
      eventosSemana,
      planteis,
      estadoPendente,
    ] = await Promise.all([
      this.prisma.plantelAtleta.count({
        where: { plantel: { temporadaId } },
      }),
      this.prisma.pagamento.aggregate({
        where: { temporadaId, estado: 'validado' },
        _sum: { valor: true },
      }),
      this.prisma.pagamento.count({
        where: { temporadaId, estado: 'aguarda_validacao' },
      }),
      this.prisma.eventoCampo.count({
        where: {
          temporadaId,
          dataHora: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      this.prisma.plantel.findMany({
        where: { temporadaId },
        include: {
          escalao: true,
          _count: { select: { atletas: true, eventos: true } },
        },
      }),
      this.prisma.estadoCicloPagamento.findFirst({ where: { slug: 'pendente' } }),
    ]);

    const receita = pagamentosValidados._sum.valor?.toString() ?? '0';

    const porEscalao = planteis.map((pl) => ({
      escalao_id: pl.escalaoId,
      nome_sub_n: pl.escalao.nomeSubN,
      nome_fpf: pl.escalao.nomeFpf,
      num_atletas: pl._count.atletas,
      num_eventos: pl._count.eventos,
    }));

    const alertas: Array<{ tom: string; titulo: string; detalhe: string }> = [];
    if (pagamentosPendentes > 0) {
      alertas.push({
        tom: 'warn',
        titulo: `${pagamentosPendentes} pagamentos aguardam validação`,
        detalhe: 'Tesoureiro deve rever a fila de validação.',
      });
    }
    if (estadoPendente) {
      const lancPendentes = await this.prisma.lancamentoFinanceiro.count({
        where: { temporadaId, estadoCicloId: estadoPendente.id },
      });
      if (lancPendentes > 0) {
        alertas.push({
          tom: 'error',
          titulo: `${lancPendentes} lançamentos financeiros pendentes`,
          detalhe: 'Consultar módulo financeiro para detalhe.',
        });
      }
    }

    const proximosJogos = await this.prisma.eventoCampo.findMany({
      where: {
        temporadaId,
        discriminador: 'jogo',
        dataHora: { gte: new Date() },
      },
      orderBy: { dataHora: 'asc' },
      take: 5,
      include: { plantel: { include: { escalao: true } } },
    });

    return {
      temporada: {
        id: temporada.id,
        nome: temporada.nome,
      },
      kpis: {
        atletas_activos: atletasActivos,
        receita_acumulada: receita,
        pagamentos_pendentes: pagamentosPendentes,
        eventos_semana: eventosSemana,
      },
      por_escalao: porEscalao,
      alertas,
      proximos_jogos: proximosJogos.map((e) => ({
        id: e.id,
        data_hora: e.dataHora.toISOString(),
        titulo: e.titulo ?? `${e.plantel.escalao.nomeSubN} — jogo`,
        local: e.local,
        escalao: e.plantel.escalao.nomeSubN,
      })),
    };
  }

  async listOperadoresBar() {
    const rows = await this.prisma.operadorBar.findMany({
      where: { activo: true },
      include: {
        utilizador: { include: { pessoa: true } },
      },
    });
    return rows.map((o) => ({
      id: o.id,
      utilizador_id: o.utilizadorId,
      nome: o.utilizador.pessoa?.nome ?? o.utilizador.email,
      email: o.utilizador.email,
      veterano: o.veterano,
    }));
  }

  async listAreas() {
    const rows = await this.prisma.areaResponsabilidade.findMany({
      where: { activa: true },
      orderBy: { nome: 'asc' },
      select: {
        id: true,
        nome: true,
        responsavelUtilizadorId: true,
      },
    });
    return rows.map((a) => ({
      id: a.id,
      nome: a.nome,
      responsavel_utilizador_id: a.responsavelUtilizadorId,
    }));
  }
}
