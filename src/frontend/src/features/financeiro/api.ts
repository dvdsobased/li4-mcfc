import { apiRequest } from '@/lib/api-client';

export type ContaCorrenteResumo = {
  id: string;
  pessoa_id: string;
  pessoa_nome: string;
  tipo_regime: string;
  activa: boolean;
  saldo: string;
};

export type LancamentoResumo = {
  id: string;
  valor: string;
  montante: string;
  sentido: string;
  categoria_codigo: string;
  centro_custo_slug: string;
  estado_ciclo: string;
  data_movimento: string;
  descricao: string | null;
};

export type ItemConciliacaoResumo = {
  id: string;
  origem_tipo: string;
  origem_id: string;
  estado: string;
  valor: string;
  rotulo_origem?: string;
};

export async function finContasList() {
  return apiRequest<ContaCorrenteResumo[]>('/financeiro/contas-correntes');
}

export async function finContaGet(id: string) {
  return apiRequest<ContaCorrenteResumo & { lancamentos: LancamentoResumo[] }>(
    `/financeiro/contas-correntes/${id}`,
  );
}

export async function finLancamentosList() {
  return apiRequest<LancamentoResumo[]>('/financeiro/lancamentos');
}

export async function finLancamentoCreate(body: {
  valor: string;
  sentido: 'receita' | 'despesa';
  categoria_id: string;
  centro_custo_id: string;
  conta_corrente_id?: string;
  descricao?: string;
}) {
  return apiRequest<LancamentoResumo>('/financeiro/lancamentos', {
    method: 'POST',
    body,
  });
}

export async function finLancamentoValidar(id: string) {
  return apiRequest<LancamentoResumo>(`/financeiro/lancamentos/${id}/validar`, {
    method: 'POST',
  });
}

export async function finConciliacaoList(estado?: string) {
  const qs = estado ? `?estado=${estado}` : '';
  return apiRequest<ItemConciliacaoResumo[]>(`/financeiro/conciliacao/itens${qs}`);
}

export async function finConciliacaoReconciliar(id: string) {
  return apiRequest<ItemConciliacaoResumo>(
    `/financeiro/conciliacao/itens/${id}/reconciliar`,
    { method: 'POST', body: {} },
  );
}

export async function finExportarToc(body?: {
  periodo_inicio?: string;
  periodo_fim?: string;
}) {
  return apiRequest<{
    id: string;
    ficheiro_tabular_url: string;
    estado: string;
    linhas: number;
  }>('/financeiro/exportacoes/toc', { method: 'POST', body: body ?? {} });
}

export async function finLembreteEnviar(body: {
  conta_corrente_id: string;
  preview_apenas?: boolean;
}) {
  return apiRequest<{ preview: boolean; mensagem: string; id: string }>(
    '/financeiro/devedores/lembretes',
    { method: 'POST', body },
  );
}

export type RelatorioAg = {
  periodo: { desde: string; ate: string };
  resumo_financeiro: {
    receitas_total: string;
    despesas_total: string;
    saldo: string;
    lancamentos_confirmados: number;
  };
  por_categoria: Array<{
    codigo: string;
    nome: string;
    receitas: number;
    despesas: number;
  }>;
  actividade_desportiva: {
    eventos_campo: number;
    inscricoes_fpf_regularizadas: number;
  };
  declaracao_academica: string;
};

export async function finRelatorioAg(params?: { desde?: string; ate?: string }) {
  const q = new URLSearchParams();
  if (params?.desde) q.set('desde', params.desde);
  if (params?.ate) q.set('ate', params.ate);
  const suffix = q.toString() ? `?${q}` : '';
  return apiRequest<RelatorioAg>(`/financeiro/relatorios/ag${suffix}`);
}
