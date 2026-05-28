import { Module } from '@nestjs/common';
import { AuditoriaModule } from '../auditoria/auditoria.module';
import { ConfiguracaoController } from './configuracao.controller';
import { ConfiguracaoService } from './configuracao.service';
import { FeatureFlagService } from './feature-flag.service';
import { FeatureFlagGuard } from './guards/feature-flag.guard';

@Module({
  imports: [AuditoriaModule],
  controllers: [ConfiguracaoController],
  providers: [ConfiguracaoService, FeatureFlagService, FeatureFlagGuard],
  exports: [FeatureFlagService, ConfiguracaoService],
})
export class ConfiguracaoModule {}
