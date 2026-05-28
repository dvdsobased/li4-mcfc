import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Put,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from '../common/decorators/public.decorator';
import { RequireCapability } from '../common/decorators/require-capability.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { MagicLinkSolicitarDto } from './dto/magic-link-solicitar.dto';
import { MagicLinkVerificarDto } from './dto/magic-link-verificar.dto';
import { McfcContextoDto } from './dto/mcfc-contexto.dto';
import { parseMcfcContextoHeader } from '../common/utils/mcfc-contexto';
import { JwtPayload } from '../common/types/api-envelope';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('magic-link/solicitar')
  @HttpCode(HttpStatus.ACCEPTED)
  async solicitar(@Body() dto: MagicLinkSolicitarDto) {
    const result = await this.auth.solicitarMagicLink(dto.email);
    return {
      sucesso: true,
      dados: result.dev_token ? { dev_token: result.dev_token } : null,
    };
  }

  @Public()
  @Post('magic-link/verificar')
  @HttpCode(HttpStatus.OK)
  async verificar(@Body() dto: MagicLinkVerificarDto) {
    return this.auth.verificarMagicLink(dto.token);
  }

  @Get('sessao')
  @RequireCapability('auth.sessao.ler')
  async getSessao(
    @CurrentUser() user: JwtPayload,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader);
    return this.auth.getSessao(user.sub, ctx);
  }

  /** MCFC-T-INT-SHL-02 — menu filtrado por capabilities efectivas. */
  @Get('sessao/menu')
  @RequireCapability('auth.sessao.ler')
  async getMenuSessao(
    @CurrentUser() user: JwtPayload,
    @Headers('x-mcfc-contexto') contextoHeader?: string,
  ) {
    const ctx = parseMcfcContextoHeader(contextoHeader);
    return this.auth.getMenuSessao(user.sub, ctx);
  }

  @Delete('sessao')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequireCapability('auth.sessao.terminar')
  terminarSessao(): void {
    return;
  }

  @Put('contexto-activo')
  @RequireCapability('auth.contexto.definir')
  async putContextoActivo(
    @CurrentUser() user: JwtPayload,
    @Body() dto: McfcContextoDto,
  ) {
    return this.auth.definirContextoActivo(user.sub, dto);
  }
}
