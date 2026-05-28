import { Module } from '@nestjs/common';
import { FinanceiroController } from './financeiro.controller';
import { FinanceiroService } from './financeiro.service';
import { FinanceiroExportService } from './financeiro-export.service';
import { FinanceiroIntegracaoService } from './financeiro-integracao.service';

@Module({
  controllers: [FinanceiroController],
  providers: [
    FinanceiroService,
    FinanceiroExportService,
    FinanceiroIntegracaoService,
  ],
  exports: [FinanceiroIntegracaoService],
})
export class FinanceiroModule {}
