import { Module } from '@nestjs/common';
import { TacticoController } from './tactico.controller';
import { TacticoService } from './tactico.service';

@Module({
  controllers: [TacticoController],
  providers: [TacticoService],
  exports: [TacticoService],
})
export class TacticoModule {}
