import { Module } from '@nestjs/common';
import { FinanceiroModule } from '../financeiro/financeiro.module';
import { BarController } from './bar.controller';
import { BarService } from './bar.service';

@Module({
  imports: [FinanceiroModule],
  controllers: [BarController],
  providers: [BarService],
  exports: [BarService],
})
export class BarModule {}
