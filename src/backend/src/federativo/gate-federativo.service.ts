import { ConflictException, Injectable } from '@nestjs/common';
import {
  DiscriminadorEventoCampo,
  EstadoInscricaoFpf,
  GateFederativoModo,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const ESTADOS_IRREGULARES: EstadoInscricaoFpf[] = [
  EstadoInscricaoFpf.irregular,
  EstadoInscricaoFpf.documentacao_em_falta,
];

export type GateEvaluation = {
  bloqueado: boolean;
  codigo?: string;
  mensagem?: string;
  alertas: string[];
};

@Injectable()
export class GateFederativoService {
  constructor(private readonly prisma: PrismaService) {}

  async getModo(): Promise<GateFederativoModo> {
    const cfg = await this.prisma.gateFederativoConfig.findFirst();
    return cfg?.gateModo ?? GateFederativoModo.consultivo;
  }

  async assertConvocatoriaAllowed(
    atletaIds: string[],
    eventoId: string,
    overrideJustificacao?: string,
  ): Promise<GateEvaluation> {
    const alertas: string[] = [];
    const evento = await this.prisma.eventoCampo.findUniqueOrThrow({
      where: { id: eventoId },
      include: { tipoEventoCampo: true },
    });

    const modo = await this.getModo();
    const isJogoOficial =
      evento.discriminador === DiscriminadorEventoCampo.jogo &&
      evento.tipoEventoCampo.slug === 'jogo_oficial';

    const diasAteJogo =
      (evento.dataHora.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    const jogoProximo = isJogoOficial && diasAteJogo >= 0 && diasAteJogo <= 7;

    for (const atletaId of atletaIds) {
      const atleta = await this.prisma.atleta.findUniqueOrThrow({
        where: { id: atletaId },
        include: { pessoa: true },
      });
      const inscricao = await this.prisma.inscricaoFpf.findFirst({
        where: {
          pessoaId: atleta.pessoaId,
          temporadaId: evento.temporadaId,
        },
        orderBy: { actualizadoEm: 'desc' },
      });

      if (inscricao && ESTADOS_IRREGULARES.includes(inscricao.estado)) {
        alertas.push(
          `Inscrição ${inscricao.estado} — ${atleta.pessoa.nome}`,
        );

        if (
          modo === GateFederativoModo.bloqueio_condicional &&
          jogoProximo &&
          !overrideJustificacao
        ) {
          throw new ConflictException({
            codigo: 'FED_GATE_BLOCKED',
            mensagem:
              'Inscrição não regularizada — contactar secretário antes de convocar para jogo oficial.',
            atleta_id: atletaId,
          });
        }
      }

      const consent = await this.prisma.consentimentoRgpd.findFirst({
        where: {
          pessoaId: atleta.pessoaId,
          finalidade: 'tratamento_dados_federativo',
          aceite: true,
          revogadoEm: null,
        },
      });
      if (!consent) {
        alertas.push(`Consentimento RGPD em falta — ${atleta.pessoa.nome}`);
      }
    }

    return { bloqueado: false, alertas };
  }
}
