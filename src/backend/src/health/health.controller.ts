import { Controller, Get } from '@nestjs/common';
import { RequireCapability } from '../common/decorators/require-capability.decorator';

/**
 * Endpoint de integração MCFC-T-INT-SHL-01 — verifica capability guard.
 */
@Controller('_health')
export class HealthController {
  @Get('capability-check')
  @RequireCapability('pag.pagamento.validar')
  capabilityCheck() {
    return {
      sucesso: true,
      dados: { ok: true },
    };
  }
}
