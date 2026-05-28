import { Injectable } from '@nestjs/common';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Prisma } from '@prisma/client';

export const TOC_CSV_HEADER =
  'data_movimento;data_imputacao;categoria_codigo;centro_custo_slug;conta_corrente_id;sentido;montante;descricao;origem_tipo;origem_id;estado_ciclo';

type LinhaExportacao = {
  dataMovimento: Date;
  dataImputacao: Date;
  categoriaCodigo: string;
  centroCustoSlug: string;
  contaCorrenteId: string | null;
  sentido: string;
  montante: Prisma.Decimal;
  descricao: string | null;
  origemTipo: string | null;
  origemId: string | null;
  estadoCicloSlug: string;
};

@Injectable()
export class FinanceiroExportService {
  private readonly exportDir = join(process.cwd(), 'uploads', 'exports', 'toc');

  gerarCsv(
    exportId: string,
    temporadaNome: string,
    linhas: LinhaExportacao[],
  ): string {
    mkdirSync(this.exportDir, { recursive: true });
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const safeTemporada = temporadaNome.replace(/[^a-zA-Z0-9_-]+/g, '-');
    const filename = `toc-export-${safeTemporada}-${stamp}-${exportId.slice(0, 8)}.csv`;
    const filepath = join(this.exportDir, filename);

    const body = linhas
      .map((l) =>
        [
          formatDate(l.dataMovimento),
          formatDate(l.dataImputacao),
          l.categoriaCodigo,
          l.centroCustoSlug,
          l.contaCorrenteId ?? '',
          l.sentido,
          l.montante.toFixed(2),
          escapeCsv(l.descricao ?? ''),
          l.origemTipo ?? '',
          l.origemId ?? '',
          l.estadoCicloSlug,
        ].join(';'),
      )
      .join('\n');

    const csv = `\uFEFF${TOC_CSV_HEADER}\n${body}\n`;
    writeFileSync(filepath, csv, 'utf8');
    return `/uploads/exports/toc/${filename}`;
  }
}

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function escapeCsv(value: string): string {
  if (value.includes(';') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
