import { Module } from '@nestjs/common';
import { CampoController } from './campo.controller';
import { CampoService } from './campo.service';
import { FederativoModule } from '../federativo/federativo.module';
import { PolicyModule } from '../policy/policy.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PolicyModule, PrismaModule, FederativoModule],
  controllers: [CampoController],
  providers: [CampoService],
})
export class CampoModule {}
