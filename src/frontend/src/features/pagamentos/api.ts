import { apiFormData, apiRequest } from '@/lib/api-client';
import type { ContextoPagamentoResumo, PagamentoResumo } from '@/types/api';

export type EntregaResumo = {
  id: string;
  identificador: string;
  estado: string;
  total: string;
  data_fecho: string | null;
  pd_utilizador_id: string;
  pagamento_ids: string[];
};

export async function pagContextosList() {
  return apiRequest<ContextoPagamentoResumo[]>('/pagamentos/contextos');
}

export type QuotaEscalaoLinha = {
  atleta_id: string;
  pessoa_id: string;
  nome: string;
  semaforo: 'em_dia' | 'pendente' | 'atraso';
  ultimo_estado: string | null;
  ultimo_valor: string | null;
};

export type QuotasEscalaoDashboard = {
  escalao_id: string;
  escalao_nome: string;
  contexto: string;
  linhas: QuotaEscalaoLinha[];
};

export async function pagamentosQuotasEscalao() {
  return apiRequest<QuotasEscalaoDashboard>('/pagamentos/quotas-escalao');
}

export async function pagamentosList(params?: { estado?: string }) {
  const search = new URLSearchParams();
  if (params?.estado) {
    search.set('estado', params.estado);
  }
  const qs = search.toString();
  return apiRequest<PagamentoResumo[]>(`/pagamentos${qs ? `?${qs}` : ''}`);
}

export async function pagamentosCreate(body: {
  contexto_pagamento_id: string;
  pagador_pessoa_id: string;
  valor: string;
  canal: 'mbway' | 'numerario' | 'iban';
  periodo_referencia?: string;
  pd_utilizador_id?: string;
}) {
  return apiRequest<PagamentoResumo>('/pagamentos', {
    method: 'POST',
    body,
  });
}

export async function pagamentosComprovativoUpload(
  pagamentoId: string,
  file: File,
) {
  const form = new FormData();
  form.append('file', file);
  return apiFormData<PagamentoResumo>(
    `/pagamentos/${pagamentoId}/comprovativo`,
    form,
  );
}

export async function pagamentosValidar(pagamentoId: string) {
  return apiRequest<PagamentoResumo>(`/pagamentos/${pagamentoId}/validar`, {
    method: 'POST',
  });
}

export async function pagamentosRejeitar(pagamentoId: string, motivo: string) {
  return apiRequest<PagamentoResumo>(`/pagamentos/${pagamentoId}/rejeitar`, {
    method: 'POST',
    body: { motivo },
  });
}

export async function pagEntregasList() {
  return apiRequest<EntregaResumo[]>('/pagamentos/entregas');
}

export async function pagEntregasCreate(pagamentoIds: string[]) {
  return apiRequest<EntregaResumo>('/pagamentos/entregas', {
    method: 'POST',
    body: { pagamento_ids: pagamentoIds },
  });
}

export async function pagEntregasFechar(entregaId: string) {
  return apiRequest<EntregaResumo>(`/pagamentos/entregas/${entregaId}/fechar`, {
    method: 'POST',
  });
}
