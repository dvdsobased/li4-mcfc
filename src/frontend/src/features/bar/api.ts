import { apiRequest } from '@/lib/api-client';

export type SessaoBarResumo = {
  id: string;
  estado: 'aberta' | 'fechada' | 'conciliada';
  aberta_em: string;
  fechada_em: string | null;
  fundo_maneio: string;
  receita_estimada: string;
  total_despesas: string;
  lucro: string | null;
  evento_campo_id: string | null;
};

export type SessaoBarDetalhe = SessaoBarResumo & {
  numerario_caixa: string | null;
  mbway_declarado_total: string;
  despesas: Array<{
    id: string;
    categoria_slug: string;
    categoria_nome: string;
    valor: string;
    descricao: string | null;
  }>;
  declaracoes_mbway: Array<{
    id: string;
    telemovel: string;
    valor: string;
    compromissos: Array<{ id: string; valor: string; estado: string }>;
  }>;
  numerario: { id: string; valor: string; estado: string } | null;
};

export async function barSessoesList() {
  return apiRequest<SessaoBarResumo[]>('/bar/sessoes');
}

export async function barSessaoCreate(body: {
  fundo_maneio: string;
  evento_campo_id?: string;
}) {
  return apiRequest<SessaoBarDetalhe>('/bar/sessoes', {
    method: 'POST',
    body,
  });
}

export async function barSessaoGet(id: string) {
  return apiRequest<SessaoBarDetalhe>(`/bar/sessoes/${id}`);
}

export async function barDespesaCreate(
  sessaoId: string,
  body: { categoria_slug: string; valor: string; descricao?: string },
) {
  return apiRequest<{ id: string; valor: string }>(
    `/bar/sessoes/${sessaoId}/despesas`,
    { method: 'POST', body },
  );
}

export async function barMbwayCreate(
  sessaoId: string,
  body: { telemovel: string; valor: string },
) {
  return apiRequest<{ id: string; valor: string }>(
    `/bar/sessoes/${sessaoId}/mbway`,
    { method: 'POST', body },
  );
}

export async function barNumerarioCreate(sessaoId: string, body: { valor: string }) {
  return apiRequest<{ id: string; valor: string }>(
    `/bar/sessoes/${sessaoId}/numerario`,
    { method: 'POST', body },
  );
}

export async function barSessaoFechar(
  sessaoId: string,
  body: { numerario_caixa: string; ajuste_fundo_maneio?: string },
) {
  return apiRequest<SessaoBarDetalhe>(`/bar/sessoes/${sessaoId}/fechar`, {
    method: 'POST',
    body,
  });
}
