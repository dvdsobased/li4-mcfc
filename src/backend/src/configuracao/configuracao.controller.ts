import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ConfiguracaoService } from './configuracao.service';
import { FeatureFlagService } from './feature-flag.service';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { RequireFeature } from '../common/decorators/require-feature.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtPayload } from '../common/types/api-envelope';
import { ConfigInstanciaPatchDto } from './dto/config-instancia-patch.dto';
import { ConfigBarPatchDto } from './dto/config-bar-patch.dto';
import { FuncionalidadesPatchDto } from './dto/funcionalidade-patch.dto';
import { FeatureFlagGuard } from './guards/feature-flag.guard';

@Controller('config')
export class ConfiguracaoController {
  constructor(
    private readonly config: ConfiguracaoService,
    private readonly flags: FeatureFlagService,
  ) {}

  @Get('instancia')
  @RequireCapability('config.instancia.ler')
  async getInstancia() {
    const dados = await this.config.getInstancia();
    return { sucesso: true, dados };
  }

  @Patch('instancia')
  @RequireCapability('config.instancia.gerir')
  async patchInstancia(@Body() dto: ConfigInstanciaPatchDto) {
    const dados = await this.config.patchInstancia(dto);
    return { sucesso: true, dados };
  }

  @Get('bar')
  @RequireCapability('config.bar.ler')
  async getBar() {
    const dados = await this.config.getBar();
    return { sucesso: true, dados };
  }

  @Patch('bar')
  @RequireCapability('config.bar.gerir')
  async patchBar(@Body() dto: ConfigBarPatchDto) {
    const dados = await this.config.patchBar(dto);
    return { sucesso: true, dados };
  }

  @Get('funcionalidades-opcionais')
  @RequireCapability('config.flag.ler')
  async listFlags() {
    const dados = await this.flags.listAll();
    return { sucesso: true, dados };
  }

  @Patch('funcionalidades-opcionais')
  @RequireCapability('config.flag.gerir')
  async patchFlags(
    @CurrentUser() user: JwtPayload,
    @Body() dto: FuncionalidadesPatchDto,
  ) {
    const resultados = [];
    for (const item of dto.flags) {
      const updated = await this.flags.setActive(
        user.sub,
        item.slug,
        item.activa,
        'global',
      );
      if (!updated) {
        throw new ForbiddenException({
          codigo: 'FORBIDDEN',
          mensagem: `Sem permissão para alterar flag ${item.slug}.`,
        });
      }
      resultados.push(updated);
    }
    return { sucesso: true, dados: resultados };
  }

  @Get('funcionalidades-opcionais/bar')
  @RequireCapability('config.bar.gerir')
  async listFlagsBar() {
    const dados = await this.flags.listAll('BarModule');
    return { sucesso: true, dados };
  }

  @Patch('funcionalidades-opcionais/bar')
  @RequireCapability('config.bar.gerir')
  async patchFlagsBar(
    @CurrentUser() user: JwtPayload,
    @Body() dto: FuncionalidadesPatchDto,
  ) {
    const resultados = [];
    for (const item of dto.flags) {
      const updated = await this.flags.setActive(
        user.sub,
        item.slug,
        item.activa,
        'bar',
        ['BarModule'],
      );
      if (!updated) {
        throw new ForbiddenException({
          codigo: 'FORBIDDEN',
          mensagem: `Flag ${item.slug} não pertence ao módulo Bar.`,
        });
      }
      resultados.push(updated);
    }
    return { sucesso: true, dados: resultados };
  }

  @Get('catalogos/tatica')
  @RequireCapability('config.catalogo.ler')
  async catalogosTatica() {
    const dados = await this.config.getCatalogosTatica();
    return { sucesso: true, dados };
  }

  /** Endpoint de integração — MCFC-T-INT-CFG-01 (503 quando flag off). */
  @Get('demo/bar-stock')
  @RequireCapability('config.flag.ler')
  @UseGuards(FeatureFlagGuard)
  @RequireFeature('bar.stock_aproximado')
  async demoBarStock() {
    const dados = await this.config.demoFlagGated();
    return { sucesso: true, dados };
  }
}
