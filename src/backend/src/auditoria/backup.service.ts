import { Injectable } from '@nestjs/common';
import { readFile } from 'fs/promises';
import { join } from 'path';

export type EstadoBackupResumo = {
  ultimo_backup: {
    concluido_em: string;
    estado: 'em_curso' | 'sucesso' | 'falha';
    tamanho_bytes: number;
    tipo?: string;
  } | null;
  proximo_agendado: string | null;
  historico_recente?: Array<{
    concluido_em: string;
    estado: string;
    tamanho_bytes: number;
  }>;
  fonte: string;
  nota_academica?: string;
};

@Injectable()
export class BackupService {
  private readonly manifestPath = join(process.cwd(), 'backups', 'estado.json');

  async getEstado(): Promise<EstadoBackupResumo> {
    try {
      const raw = await readFile(this.manifestPath, 'utf-8');
      return JSON.parse(raw) as EstadoBackupResumo;
    } catch {
      return {
        ultimo_backup: null,
        proximo_agendado: null,
        fonte: 'indisponivel',
        nota_academica:
          'Manifesto backups/estado.json não encontrado. Executar sidecar ADR 13.003 ou npm run demo:reset.',
      };
    }
  }
}
