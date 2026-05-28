import { Module } from '@nestjs/common';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import {
  FederativoController,
  FichaJogoController,
} from './federativo.controller';
import { FederativoExportService } from './federativo-export.service';
import { FederativoService } from './federativo.service';
import { FichaJogoPdfService } from './ficha-jogo-pdf.service';
import { GateFederativoService } from './gate-federativo.service';

@Module({
  imports: [AuditoriaModule],
  controllers: [FederativoController, FichaJogoController],
  providers: [
    FederativoService,
    FederativoExportService,
    FichaJogoPdfService,
    GateFederativoService,
  ],
  exports: [GateFederativoService, FederativoService],
})
export class FederativoModule {}
