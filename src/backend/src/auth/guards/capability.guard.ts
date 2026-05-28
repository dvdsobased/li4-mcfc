import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CAPABILITY_KEY } from '../../common/decorators/require-capability.decorator';
import { PolicyService } from '../../policy/policy.service';
import { AuthenticatedRequest } from '../../common/decorators/current-user.decorator';
import { McfcContexto } from '../../common/types/api-envelope';

@Injectable()
export class CapabilityGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly policy: PolicyService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string | undefined>(
      CAPABILITY_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const allowed = await this.policy.hasCapability(
      request.user.sub,
      required,
      request.mcfcContexto as McfcContexto | undefined,
    );

    if (!allowed) {
      throw new ForbiddenException({
        codigo: 'FORBIDDEN',
        mensagem: `Capability ${required} em falta para o contexto activo.`,
        detalhes: [],
      });
    }

    return true;
  }
}
