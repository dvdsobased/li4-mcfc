import { apiRequest } from '@/lib/api-client';

export type InscricaoFpfResumo = {
  id: string;
  pessoa_id: string;
  pessoa_nome?: string;
  temporada_id: string;
  escalao_id: string;
  escalao_nome?: string;
  estado: string;
  numero_federado: string | null;
};

export async function fedListarInscricoes(temporadaId: string, escalaoId: string) {
  const q = new URLSearchParams({ temporada_id: temporadaId, escalao_id: escalaoId });
  return apiRequest<InscricaoFpfResumo[]>(`/federativo/inscricoes?${q}`);
}

export async function fedExportarPortal(temporadaId: string, escalaoId: string) {
  return apiRequest<{
    id: string;
    estado: string;
    ficheiro_csv_url: string | null;
    erros_validacao: Array<{ atleta_id: string; campo: string; codigo: string }>;
  }>('/federativo/exportacoes/portal-af-porto', {
    method: 'POST',
    body: JSON.stringify({ temporada_id: temporadaId, escalao_id: escalaoId }),
  });
}

export async function fedGerarFichaJogo(eventoId: string) {
  return apiRequest<{ pdf_url: string }>(`/campo/eventos/${eventoId}/ficha-jogo`, {
    method: 'POST',
  });
}
