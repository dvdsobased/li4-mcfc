import { apiRequest } from '@/lib/api-client';
import type {
  ConvocatoriaResposta,
  EventoCampoResumo,
  PresencasResposta,
  RelatorioFormacaoResposta,
} from '@/types/api';

export async function campoEventosList() {
  return apiRequest<EventoCampoResumo[]>('/campo/eventos');
}

export async function campoEventoGet(id: string) {
  return apiRequest<EventoCampoResumo>(`/campo/eventos/${id}`);
}

export async function campoPresencasList(eventoId: string) {
  return apiRequest<PresencasResposta>(`/campo/eventos/${eventoId}/presencas`);
}

export async function campoPresencasPut(
  eventoId: string,
  presencas: { atleta_id: string; presente: boolean }[],
) {
  return apiRequest<PresencasResposta>(`/campo/eventos/${eventoId}/presencas`, {
    method: 'PUT',
    body: { presencas },
  });
}

export async function campoConvocatoriaGet(eventoId: string) {
  return apiRequest<ConvocatoriaResposta>(
    `/campo/eventos/${eventoId}/convocatoria`,
  );
}

export async function campoConvocatoriaPut(
  eventoId: string,
  body: {
    estado: 'rascunho' | 'publicada';
    atleta_ids: string[];
    mensagem?: string;
  },
) {
  return apiRequest<ConvocatoriaResposta>(
    `/campo/eventos/${eventoId}/convocatoria`,
    { method: 'PUT', body },
  );
}

export async function campoConfirmacoesPatch(
  eventoId: string,
  body: {
    atleta_id: string;
    confirmacao: 'disponivel' | 'indisponivel';
    nota?: string;
  },
) {
  return apiRequest<ConvocatoriaResposta>(
    `/campo/eventos/${eventoId}/confirmacoes`,
    { method: 'PATCH', body },
  );
}

export async function campoRelatorioEscalaoGet(escalaoId: string) {
  return apiRequest<RelatorioFormacaoResposta>(
    `/campo/escaloes/${escalaoId}/relatorio`,
  );
}

export type BoleiaResumo = {
  id: string;
  evento_id: string;
  ofertante: { id: string; nome: string };
  atleta_beneficiario: { id: string; nome: string } | null;
  lugares: number;
  local_encontro: string | null;
  nota: string | null;
  estado: string;
};

export async function campoBoleiasList(eventoId: string) {
  const q = new URLSearchParams({ evento_id: eventoId });
  return apiRequest<BoleiaResumo[]>(`/campo/boleias?${q}`);
}

export async function campoBoleiaCreate(body: {
  evento_id: string;
  lugares: number;
  local_encontro?: string;
  nota?: string;
  aceitar_disclaimer: boolean;
}) {
  return apiRequest<BoleiaResumo>('/campo/boleias', { method: 'POST', body });
}
