import { Injectable, NotFoundException } from '@nestjs/common';
import { EstadoInscricaoFpf, GateFederativoModo } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../auditoria/audit.service';
import { InscricaoCreateDto } from './dto/inscricao-create.dto';
import { InscricaoPatchDto } from './dto/inscricao-patch.dto';
import { FederativoExportService } from './federativo-export.service';
import { FichaJogoPdfService } from './ficha-jogo-pdf.service';

@Injectable()
export class FederativoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly exportService: FederativoExportService,
    private readonly fichaPdf: FichaJogoPdfService,
    private readonly audit: AuditService,
  ) {}

  async criarInscricao(dto: InscricaoCreateDto) {
    const atleta = await this.prisma.atleta.findFirst({
      where: { pessoaId: dto.pessoa_id },
    });
    if (!atleta) {
      throw new NotFoundException({
        codigo: 'NOT_FOUND',
        mensagem: 'Pessoa sem registo de atleta.',
      });
    }

    const row = await this.prisma.inscricaoFpf.create({
      data: {
        pessoaId: dto.pessoa_id,
        temporadaId: dto.temporada_id,
        escalaoId: dto.escalao_id,
        estado: (dto.estado as EstadoInscricaoFpf) ?? EstadoInscricaoFpf.rascunho,
        numeroFederado: dto.numero_federado ?? null,
        observacoes: dto.observacoes ?? null,
      },
    });

    return this.toInscricaoResposta(row);
  }

  async listarInscricoes(temporadaId?: string, escalaoId?: string) {
    const rows = await this.prisma.inscricaoFpf.findMany({
      where: {
        ...(temporadaId ? { temporadaId: temporadaId } : {}),
        ...(escalaoId ? { escalaoId } : {}),
      },
      include: { pessoa: true, escalao: true },
      orderBy: { actualizadoEm: 'desc' },
    });
    return rows.map((r) => ({
      ...this.toInscricaoResposta(r),
      pessoa_nome: r.pessoa.nome,
      escalao_nome: r.escalao.nomeSubN,
    }));
  }

  async actualizarInscricao(id: string, dto: InscricaoPatchDto) {
    const row = await this.prisma.inscricaoFpf.update({
      where: { id },
      data: {
        ...(dto.estado ? { estado: dto.estado as EstadoInscricaoFpf } : {}),
        ...(dto.numero_federado !== undefined
          ? { numeroFederado: dto.numero_federado }
          : {}),
        ...(dto.observacoes !== undefined ? { observacoes: dto.observacoes } : {}),
      },
    });
    return this.toInscricaoResposta(row);
  }

  async exportarPortal(
    temporadaId: string,
    escalaoId: string,
    criadoPorId: string,
  ) {
    return this.exportService.exportarPortal(temporadaId, escalaoId, criadoPorId);
  }

  async gerarFichaJogo(eventoCampoId: string, geradoPorId: string) {
    const pdfUrl = await this.fichaPdf.gerar(eventoCampoId, geradoPorId);
    return { pdf_url: pdfUrl };
  }

  async definirGateModo(modo: GateFederativoModo) {
    const existing = await this.prisma.gateFederativoConfig.findFirst();
    if (existing) {
      return this.prisma.gateFederativoConfig.update({
        where: { id: existing.id },
        data: { gateModo: modo },
      });
    }
    return this.prisma.gateFederativoConfig.create({
      data: { gateModo: modo },
    });
  }

  async overrideGate(
    actorId: string,
    atletaIds: string[],
    eventoId: string,
    justificacao: string,
  ) {
    await this.audit.emit({
      actorId,
      tipoEvento: 'federativo.gate.override',
      entidadeAlvo: 'evento_campo',
      idAlvo: eventoId,
      payload: { atleta_ids: atletaIds, justificacao },
    });
    return { override: true, justificacao };
  }

  private toInscricaoResposta(row: {
    id: string;
    pessoaId: string;
    temporadaId: string;
    escalaoId: string;
    estado: EstadoInscricaoFpf;
    numeroFederado: string | null;
    observacoes: string | null;
    actualizadoEm: Date;
  }) {
    return {
      id: row.id,
      pessoa_id: row.pessoaId,
      temporada_id: row.temporadaId,
      escalao_id: row.escalaoId,
      estado: row.estado,
      numero_federado: row.numeroFederado,
      observacoes: row.observacoes,
      actualizado_em: row.actualizadoEm.toISOString(),
    };
  }
}
