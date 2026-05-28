import { Module } from '@nestjs/common';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { OrganizacaoController } from './organizacao.controller';
import { OrganizacaoService } from './organizacao.service';
import { TemporadaService } from './temporada.service';

@Module({
  imports: [AuditoriaModule],
  controllers: [OrganizacaoController],
  providers: [OrganizacaoService, TemporadaService],
  exports: [OrganizacaoService, TemporadaService],
})
export class OrganizacaoModule {}
