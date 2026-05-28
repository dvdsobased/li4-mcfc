import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

export type AuditEmitInput = {
  actorId: string;
  tipoEvento: string;
  entidadeAlvo: string;
  idAlvo: string;
  temporadaId?: string;
  payload?: Prisma.InputJsonValue;
  correlacaoId?: string;
  ipOrigem?: string;
};

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async emit(input: AuditEmitInput): Promise<{ id: string }> {
    const row = await this.prisma.eventoAuditoria.create({
      data: {
        actorId: input.actorId,
        tipoEvento: input.tipoEvento,
        entidadeAlvo: input.entidadeAlvo,
        idAlvo: input.idAlvo,
        temporadaId: input.temporadaId,
        payloadJson: input.payload ?? {},
        correlacaoId: input.correlacaoId,
        ipOrigem: input.ipOrigem,
      },
      select: { id: true },
    });
    return row;
  }
}
