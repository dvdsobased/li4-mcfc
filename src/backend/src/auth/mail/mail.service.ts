import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly config: ConfigService) {}

  async sendMagicLink(email: string, token: string): Promise<void> {
    const nodeEnv = this.config.get<string>('NODE_ENV', 'development');
    if (nodeEnv === 'test') {
      return;
    }
    this.logger.log(`Magic link para ${email} (SMTP noop em ${nodeEnv})`);
    if (this.config.get<string>('MAGIC_LINK_DEV_EXPOSE') === 'true') {
      this.logger.debug(`Token dev: ${token}`);
    }
  }
}
