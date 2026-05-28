import { Injectable } from '@nestjs/common';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import AdmZip from 'adm-zip';
import { PrismaService } from '../prisma/prisma.service';

const AVISO_ACADEMICO = `Esta plataforma foi desenvolvida para avaliação académica (LI4 / Universidade do Minho).
Os controlos RGPD implementados servem demonstração técnica de requisitos e não substituem
auditoria legal, DPIA nem validação com o TOC ou encarregado de proteção de dados do clube.
Não utilizar em produção sem revisão jurídica.
`;

@Injectable()
export class RgpdExportService {
  private readonly exportDir = join(process.cwd(), 'uploads', 'exports', 'rgpd');

  constructor(private readonly prisma: PrismaService) {}

  async gerarZip(exportacaoId: string, pessoaId: string, tipo: string): Promise<string> {
    const pessoa = await this.prisma.pessoa.findUniqueOrThrow({
      where: { id: pessoaId },
      include: {
        consentimentosRgpd: true,
        pagamentos: { take: 50, orderBy: { createdAt: 'desc' } },
        atleta: {
          include: {
            presencas: {
              take: 100,
              orderBy: { updatedAt: 'desc' },
              include: { eventoCampo: true },
            },
          },
        },
      },
    });

    const eventosAuditoria = await this.prisma.eventoAuditoria.findMany({
      where: { entidadeAlvo: 'pessoa', idAlvo: pessoaId },
      take: 200,
      orderBy: { timestamp: 'desc' },
    });

    mkdirSync(this.exportDir, { recursive: true });
    const workDir = join(this.exportDir, `work-${exportacaoId}`);
    mkdirSync(workDir, { recursive: true });

    const manifest = {
      exportacao_id: exportacaoId,
      tipo_pedido: tipo,
      gerado_em: new Date().toISOString(),
      versao_schema: '1.0-academica',
      pessoa_id: pessoaId,
    };

    writeFileSync(join(workDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
    writeFileSync(
      join(workDir, 'pessoa.json'),
      JSON.stringify(
        {
          id: pessoa.id,
          nome: pessoa.nome,
          contacto: pessoa.contacto,
          data_nascimento: pessoa.dataNascimento?.toISOString().slice(0, 10) ?? null,
          numero_identificacao: pessoa.numeroIdentificacao,
        },
        null,
        2,
      ),
      'utf8',
    );
    writeFileSync(
      join(workDir, 'consentimentos.csv'),
      this.toCsv(
        ['finalidade', 'aceite', 'aceite_em', 'revogado_em'],
        pessoa.consentimentosRgpd.map((c) => [
          c.finalidade,
          String(c.aceite),
          c.aceiteEm.toISOString(),
          c.revogadoEm?.toISOString() ?? '',
        ]),
      ),
      'utf8',
    );
    writeFileSync(
      join(workDir, 'pagamentos_resumo.csv'),
      this.toCsv(
        ['id', 'valor', 'estado', 'canal', 'periodo'],
        pessoa.pagamentos.map((p) => [
          p.id,
          p.valor.toFixed(2),
          p.estado,
          p.canal,
          p.periodoReferencia ?? '',
        ]),
      ),
      'utf8',
    );
    const presencas = pessoa.atleta?.presencas ?? [];
    writeFileSync(
      join(workDir, 'presencas.csv'),
      this.toCsv(
        ['evento_id', 'presente', 'data_evento'],
        presencas.map((pr) => [
          pr.eventoCampoId,
          String(pr.presente),
          pr.eventoCampo.dataHora.toISOString(),
        ]),
      ),
      'utf8',
    );
    writeFileSync(
      join(workDir, 'eventos_auditoria_titular.csv'),
      this.toCsv(
        ['timestamp', 'tipo_evento', 'entidade_alvo', 'id_alvo'],
        eventosAuditoria.map((e) => [
          e.timestamp.toISOString(),
          e.tipoEvento,
          e.entidadeAlvo,
          e.idAlvo,
        ]),
      ),
      'utf8',
    );
    writeFileSync(join(workDir, 'LEIA-ME.txt'), AVISO_ACADEMICO, 'utf8');

    const zip = new AdmZip();
    zip.addLocalFolder(workDir);
    const filename = `export-${exportacaoId.slice(0, 8)}.zip`;
    const filepath = join(this.exportDir, filename);
    zip.writeZip(filepath);

    return `/uploads/exports/rgpd/${filename}`;
  }

  private toCsv(header: string[], rows: string[][]): string {
    const escape = (v: string) =>
      v.includes(';') || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v;
    const lines = [header.join(';'), ...rows.map((r) => r.map(escape).join(';'))];
    return `\uFEFF${lines.join('\n')}\n`;
  }
}
