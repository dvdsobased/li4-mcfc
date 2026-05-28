import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FEATURE_FLAG_KEY } from '../../common/decorators/require-feature.decorator';
import { FeatureFlagService } from '../feature-flag.service';

@Injectable()
export class FeatureFlagGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly flags: FeatureFlagService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const slug = this.reflector.getAllAndOverride<string | undefined>(
      FEATURE_FLAG_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!slug) {
      return true;
    }

    const enabled = await this.flags.isEnabled(slug);
    if (!enabled) {
      throw new ServiceUnavailableException({
        codigo: 'FEATURE_DISABLED',
        mensagem: `Funcionalidade opcional «${slug}» não está activa.`,
        detalhes: [],
      });
    }
    return true;
  }
}
