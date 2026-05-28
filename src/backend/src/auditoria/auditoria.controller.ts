import { Controller, Get, Query } from '@nestjs/common';
import { AuditoriaService } from './auditoria.service';
import { BackupService } from './backup.service';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { AuditoriaListQueryDto } from './dto/auditoria-list-query.dto';

@Controller()
export class AuditoriaController {
  constructor(
    private readonly auditoria: AuditoriaService,
    private readonly backups: BackupService,
  ) {}

  /** UC-AUD-01 — trilho com paginação e facetas (Onda 25). */
  @Get('admin/auditoria')
  @RequireCapability('auditoria.evento.ler')
  async listAdmin(@Query() query: AuditoriaListQueryDto) {
    const result = await this.auditoria.listEventos(query);
    return { sucesso: true, ...result };
  }

  @Get('admin/auditoria/exportar')
  @RequireCapability('auditoria.evento.ler')
  async exportarAdmin(@Query() query: AuditoriaListQueryDto) {
    const dados = await this.auditoria.exportEventos(query);
    return { sucesso: true, dados };
  }

  @Get('auditoria/eventos')
  @RequireCapability('auditoria.evento.ler')
  async listEventos(@Query() query: AuditoriaListQueryDto) {
    const result = await this.auditoria.listEventos(query);
    return { sucesso: true, ...result };
  }

  /** RF-AUD-08 — estado backups (manifest ADR 13.003). */
  @Get('admin/backups/estado')
  @RequireCapability('backup.estado.ler')
  async backupsEstadoAdmin() {
    const dados = await this.backups.getEstado();
    return { sucesso: true, dados };
  }

  @Get('backups/estado')
  @RequireCapability('backup.estado.ler')
  async backupsEstado() {
    const dados = await this.backups.getEstado();
    return { sucesso: true, dados };
  }
}
