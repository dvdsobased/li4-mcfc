import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import {
  detectComprovativoMime,
  extForComprovativoMime,
} from '../common/utils/magic-bytes';

const MAX_BYTES = 5 * 1024 * 1024;

@Injectable()
export class ComprovativoStorageService {
  private readonly uploadsDir = join(process.cwd(), 'uploads', 'comprovativos');

  async saveComprovativo(file: Express.Multer.File): Promise<string> {
    if (!file?.buffer?.length) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem: 'Ficheiro de comprovativo em falta.',
      });
    }

    if (file.buffer.length > MAX_BYTES) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem: 'Comprovativo excede o tamanho máximo (5 MB).',
      });
    }

    const mime = detectComprovativoMime(file.buffer);
    if (!mime) {
      throw new BadRequestException({
        codigo: 'VALIDATION',
        mensagem:
          'Tipo de ficheiro não permitido. Use JPEG, PNG, WebP ou PDF.',
      });
    }

    await mkdir(this.uploadsDir, { recursive: true });

    const ext = extForComprovativoMime(mime);
    const filename = `${randomUUID()}${ext}`;
    const absolute = join(this.uploadsDir, filename);
    await writeFile(absolute, file.buffer);

    return `/uploads/comprovativos/${filename}`;
  }
}
