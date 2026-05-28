import { Injectable } from '@nestjs/common';
import { mkdirSync, createWriteStream } from 'fs';
import { join } from 'path';
import PDFDocument from 'pdfkit';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FichaJogoPdfService {
  private readonly exportDir = join(process.cwd(), 'uploads', 'exports', 'ficha-jogo');

  constructor(private readonly prisma: PrismaService) {}

  async gerar(eventoCampoId: string, geradoPorId: string): Promise<string> {
    const evento = await this.prisma.eventoCampo.findUniqueOrThrow({
      where: { id: eventoCampoId },
      include: {
        plantel: { include: { escalao: true } },
        convocatoria: {
          include: {
            itens: {
              where: { convocado: true },
              include: { atleta: { include: { pessoa: true } } },
            },
          },
        },
      },
    });

    mkdirSync(this.exportDir, { recursive: true });
    const filename = `ficha-jogo-${eventoCampoId.slice(0, 8)}.pdf`;
    const filepath = join(this.exportDir, filename);

    await new Promise<void>((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const stream = createWriteStream(filepath);
      doc.pipe(stream);

      doc.fontSize(16).text('Ficha de Jogo — MCFC (demonstração académica)', {
        align: 'center',
      });
      doc.moveDown();
      doc.fontSize(11);
      doc.text(`Evento: ${evento.titulo ?? '—'}`);
      doc.text(`Data: ${evento.dataHora.toISOString()}`);
      doc.text(`Local: ${evento.local ?? '—'}`);
      doc.text(`Escalão: ${evento.plantel.escalao.nomeSubN}`);
      doc.text(`Adversário: ${evento.adversario ?? '—'}`);
      doc.moveDown();
      doc.text('Convocados:');
      const itens = evento.convocatoria?.itens ?? [];
      if (itens.length === 0) {
        doc.text('  (nenhum convocado)');
      } else {
        for (const item of itens) {
          const num = item.atleta.numeroCamisola ?? '—';
          doc.text(
            `  ${num} — ${item.atleta.pessoa.nome} (${item.atleta.posicao ?? '—'})`,
          );
        }
      }
      doc.moveDown();
      doc.text('Resultado: _________________________');
      doc.end();
      stream.on('finish', () => resolve());
      stream.on('error', reject);
    });

    const relPath = `/uploads/exports/ficha-jogo/${filename}`;
    await this.prisma.fichaJogoPdf.upsert({
      where: { eventoCampoId },
      create: {
        eventoCampoId,
        ficheiroPdfPath: relPath,
        geradoPorId,
      },
      update: {
        ficheiroPdfPath: relPath,
        geradoEm: new Date(),
        geradoPorId,
      },
    });

    return relPath;
  }
}
