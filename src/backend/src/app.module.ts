import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { PolicyModule } from './policy/policy.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { PagamentosModule } from './pagamentos/pagamentos.module';
import { CampoModule } from './campo/campo.module';
import { FinanceiroModule } from './financeiro/financeiro.module';
import { AuditoriaModule } from './auditoria/auditoria.module';
import { OrganizacaoModule } from './organizacao/organizacao.module';
import { BarModule } from './bar/bar.module';
import { ConfiguracaoModule } from './configuracao/configuracao.module';
import { TacticoModule } from './tactico/tactico.module';
import { RgpdModule } from './rgpd/rgpd.module';
import { FederativoModule } from './federativo/federativo.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.test'],
    }),
    PrismaModule,
    PolicyModule,
    AuthModule,
    HealthModule,
    PagamentosModule,
    CampoModule,
    FinanceiroModule,
    AuditoriaModule,
    OrganizacaoModule,
    ConfiguracaoModule,
    TacticoModule,
    BarModule,
    RgpdModule,
    FederativoModule,
  ],
})
export class AppModule {}
