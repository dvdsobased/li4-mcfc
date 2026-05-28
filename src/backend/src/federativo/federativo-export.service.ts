import { Injectable } from '@nestjs/common';
import { EstadoExportacaoAfPorto } from '@prisma/client';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { PrismaService } from '../prisma/prisma.service';

type ErroValidacao = { atleta_id: string; campo: string; codigo: string };

@Injectable()
export class FederativoExportService {
  private readonly exportDir = join(process.cwd(), 'uploads', 'exports', 'af-porto');

  constructor(private readonly prisma: PrismaService) {}

  async exportarPortal(
    temporadaId: string,
    escalaoId: string,
    criadoPorId: string,
  ) {
    const mapeamentos = await this.prisma.mapeamentoColunaAfPorto.findMany({
      where: { activo: true },
      orderBy: { colunaPortal: 'asc' },
    });

    const plantel = await this.prisma.plantel.findFirst({
      where: { temporadaId, escalaoId },
      include: {
        atletas: {
          include: {
            atleta: { include: { pessoa: true } },
          },
        },
        escalao: true,
        temporada: true,
      },
    });

    if (!plantel) {
      return this.criarExportacaoErro(
        temporadaId,
        escalaoId,
        criadoPorId,
        [{ atleta_id: '', campo: 'plantel', codigo: 'PLANTEL_INEXISTENTE' }],
      );
    }

    const erros: ErroValidacao[] = [];
    const linhas: string[][] = [];

    for (const pa of plantel.atletas) {
      const pessoa = pa.atleta.pessoa;
      const inscricao = await this.prisma.inscricaoFpf.findFirst({
        where: {
          pessoaId: pessoa.id,
          temporadaId,
          escalaoId,
        },
      });

      const valores: Record<string, string> = {
        Nome: pessoa.nome,
        DataNascimento: pessoa.dataNascimento?.toISOString().slice(0, 10) ?? '',
        NumeroIdentificacao: pessoa.numeroIdentificacao ?? '',
        EscalaoFPF: plantel.escalao.nomeFpf ?? plantel.escalao.nomeSubN,
        NumeroFederado: inscricao?.numeroFederado ?? '',
        Epoca: plantel.temporada.rotuloFederativo ?? plantel.temporada.nome,
      };

      for (const map of mapeamentos) {
        if (map.obrigatorio && !valores[map.colunaPortal]?.trim()) {
          erros.push({
            atleta_id: pa.atletaId,
            campo: map.colunaPortal,
            codigo: 'CAMPO_OBRIGATORIO',
          });
        }
      }

      linhas.push(
        mapeamentos.map((m) => valores[m.colunaPortal] ?? ''),
      );
    }

    if (erros.length > 0) {
      return this.criarExportacaoErro(temporadaId, escalaoId, criadoPorId, erros);
    }

    mkdirSync(this.exportDir, { recursive: true });
    const exportRow = await this.prisma.exportacaoAfPorto.create({
      data: {
        temporadaId,
        escalaoId,
        estado: EstadoExportacaoAfPorto.validando,
        criadoPorId,
      },
    });

    const header = mapeamentos.map((m) => m.colunaPortal).join(';');
    const body = linhas.map((l) => l.join(';')).join('\n');
    const csv = `\uFEFF${header}\n${body}\n`;
    const filename = `af-porto-${exportRow.id.slice(0, 8)}.csv`;
    const filepath = join(this.exportDir, filename);
    writeFileSync(filepath, csv, 'utf8');
    const relPath = `/uploads/exports/af-porto/${filename}`;

    await this.prisma.exportacaoAfPorto.update({
      where: { id: exportRow.id },
      data: {
        estado: EstadoExportacaoAfPorto.pronto,
        ficheiroCsvPath: relPath,
      },
    });

    return {
      id: exportRow.id,
      estado: EstadoExportacaoAfPorto.pronto,
      ficheiro_csv_url: relPath,
      erros_validacao: [],
    };
  }

  private async criarExportacaoErro(
    temporadaId: string,
    escalaoId: string,
    criadoPorId: string,
    erros: ErroValidacao[],
  ) {
    const row = await this.prisma.exportacaoAfPorto.create({
      data: {
        temporadaId,
        escalaoId,
        estado: EstadoExportacaoAfPorto.erro,
        errosValidacao: erros,
        criadoPorId,
      },
    });
    return {
      id: row.id,
      estado: row.estado,
      ficheiro_csv_url: null,
      erros_validacao: erros,
    };
  }
}
