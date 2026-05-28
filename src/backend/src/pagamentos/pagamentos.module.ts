import { Module } from '@nestjs/common';
import { PagamentosController } from './pagamentos.controller';
import { PagamentosService } from './pagamentos.service';
import { ComprovativoStorageService } from './comprovativo-storage.service';
import { PolicyModule } from '../policy/policy.module';
import { FinanceiroModule } from '../financeiro/financeiro.module';

@Module({
  imports: [PolicyModule, FinanceiroModule],
  controllers: [PagamentosController],
  providers: [PagamentosService, ComprovativoStorageService],
  exports: [PagamentosService],
})
export class PagamentosModule {}
