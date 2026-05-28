import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  EstadoExportacaoRgpd,
  Prisma,
  TipoSolicitacaoRgpd,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../auditoria/audit.service';
import { PedidoRgpdCreateDto } from './dto/pedido-rgpd-create.dto';
import { SupervisaoPutDto } from './dto/supervisao-put.dto';
import { RgpdExportService } from './rgpd-export.service';
import { RetentionService } from './retention.service';

@Injectable()
export class RgpdService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly exportService: RgpdExportService,
    private readonly retentionService: RetentionService,
    private readonly audit: AuditService,
  ) {}

  async criarPedido(dto: PedidoRgpdCreateDto, solicitadoPorId: string) {
    await this.prisma.pessoa.findUniqueOrThrow({ where: { id: dto.pessoa_id } });

    const solicitacao = await this.prisma.solicitacaoRgpd.create({
      data: {
        tipo: dto.tipo as TipoSolicitacaoRgpd,
        pessoaId: dto.pessoa_id,
        solicitadoPorId,
        descricao: dto.descricao ?? null,
      },
    });

    const exportacao = await this.prisma.exportacaoRgpd.create({
      data: {
        solicitacaoId: solicitacao.id,
        pessoaId: dto.pessoa_id,
        estado: EstadoExportacaoRgpd.pendente,
      },
    });

    setImmediate(() => {
      void this.processarExportacao(exportacao.id, dto.pessoa_id, dto.tipo);
    });

    return {
      solicitacao_id: solicitacao.id,
      exportacao_id: exportacao.id,
      estado: exportacao.estado,
    };
  }

  private async processarExportacao(
    exportacaoId: string,
    pessoaId: string,
    tipo: string,
  ) {
    try {
      await this.prisma.exportacaoRgpd.update({
        where: { id: exportacaoId },
        data: { estado: EstadoExportacaoRgpd.em_processamento },
      });
      const zipPath = await this.exportService.gerarZip(exportacaoId, pessoaId, tipo);
      await this.prisma.exportacaoRgpd.update({
        where: { id: exportacaoId },
        data: {
          estado: EstadoExportacaoRgpd.concluida,
          ficheiroZipPath: zipPath,
          concluidaEm: new Date(),
        },
      });
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro na exportação';
      await this.prisma.exportacaoRgpd.update({
        where: { id: exportacaoId },
        data: {
          estado: EstadoExportacaoRgpd.erro,
          erroMensagem: mensagem,
        },
      });
    }
  }

  async obterExportacao(id: string) {
    const row = await this.prisma.exportacaoRgpd.findUnique({
      where: { id },
      include: { solicitacao: true, pessoa: { select: { id: true, nome: true } } },
    });
    if (!row) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Exportação não encontrada.',
      });
    }
    return {
      id: row.id,
      estado: row.estado,
      tipo: row.solicitacao.tipo,
      pessoa_id: row.pessoaId,
      pessoa_nome: row.pessoa.nome,
      ficheiro_zip_url: row.ficheiroZipPath,
      erro_mensagem: row.erroMensagem,
      criada_em: row.createdAt.toISOString(),
      concluida_em: row.concluidaEm?.toISOString() ?? null,
    };
  }

  async definirSupervisao(pessoaId: string, dto: SupervisaoPutDto) {
    await this.prisma.pessoa.findUniqueOrThrow({ where: { id: pessoaId } });
    await this.prisma.utilizador.findUniqueOrThrow({
      where: { id: dto.supervisor_utilizador_id },
    });

    const row = await this.prisma.contaSupervisionada.upsert({
      where: {
        menorPessoaId_supervisorUtilizadorId: {
          menorPessoaId: pessoaId,
          supervisorUtilizadorId: dto.supervisor_utilizador_id,
        },
      },
      create: {
        menorPessoaId: pessoaId,
        supervisorUtilizadorId: dto.supervisor_utilizador_id,
        activa: dto.activa,
      },
      update: { activa: dto.activa },
    });

    return {
      id: row.id,
      menor_pessoa_id: row.menorPessoaId,
      supervisor_utilizador_id: row.supervisorUtilizadorId,
      activa: row.activa,
    };
  }

  async conformidade() {
    const politicas = await this.prisma.politicaRetencao.findMany({
      where: { activo: true },
      orderBy: { categoriaSlug: 'asc' },
    });
    const ultimaExecucao = await this.prisma.execucaoRetencao.findFirst({
      orderBy: { iniciadaEm: 'desc' },
    });
    const desde = new Date();
    desde.setDate(desde.getDate() - 90);
    const exportacoes90d = await this.prisma.exportacaoRgpd.count({
      where: { createdAt: { gte: desde } },
    });
    const consentimentosPendentes = await this.prisma.consentimentoRgpd.count({
      where: { revogadoEm: { not: null }, aceite: true },
    });

    return {
      politicas: politicas.map((p) => ({
        categoria_slug: p.categoriaSlug,
        rotulo: p.rotulo,
        unidade: p.unidade,
        valor: p.valor,
        accao_fim: p.accaoFim,
      })),
      ultima_execucao_retencao: ultimaExecucao
        ? {
            id: ultimaExecucao.id,
            iniciada_em: ultimaExecucao.iniciadaEm.toISOString(),
            totais: ultimaExecucao.totaisJson,
          }
        : null,
      exportacoes_ultimos_90_dias: exportacoes90d,
      consentimentos_revogados_activos: consentimentosPendentes,
      aviso_academico: true,
    };
  }

  async executarRetencao(actorId: string) {
    const result = await this.retentionService.executarJob();
    await this.audit.emit({
      actorId,
      tipoEvento: 'rgpd.retencao.executar',
      entidadeAlvo: 'execucao_retencao',
      idAlvo: result.execucao_id,
      payload: result as Prisma.InputJsonValue,
    });
    return result;
  }
}
