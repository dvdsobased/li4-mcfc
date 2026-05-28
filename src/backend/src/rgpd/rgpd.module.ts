import { Module } from '@nestjs/common';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { RgpdController } from './rgpd.controller';
import { RgpdExportService } from './rgpd-export.service';
import { RgpdService } from './rgpd.service';
import { RetentionService } from './retention.service';

@Module({
  imports: [AuditoriaModule],
  controllers: [RgpdController],
  providers: [RgpdService, RgpdExportService, RetentionService],
  exports: [RgpdService],
})
export class RgpdModule {}
