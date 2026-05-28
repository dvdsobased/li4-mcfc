import { apiRequest } from '@/lib/api-client';
import type { ApiSuccessEnvelope } from '@/types/api';

export type PapelResumo = {
  id: string;
  slug: string;
  nome: string;
  capabilities: string[];
};

export type AtribuicaoResumo = {
  id: string;
  utilizador_email: string;
  utilizador_nome: string;
  papel_slug: string;
  papel_nome: string;
  activa: boolean;
  data_inicio: string;
  data_fim: string | null;
};

export type VisaoGlobal = {
  temporada: { id: string; nome: string };
  kpis: {
    atletas_activos: number;
    receita_acumulada: string;
    pagamentos_pendentes: number;
    eventos_semana: number;
  };
  por_escalao: Array<{
    escalao_id: string;
    nome_sub_n: string;
    num_atletas: number;
  }>;
  alertas: Array<{ tom: string; titulo: string; detalhe: string }>;
};

export async function orgPapeisList() {
  return apiRequest<PapelResumo[]>('/organizacao/papeis');
}

export async function orgAtribuicoesList() {
  return apiRequest<AtribuicaoResumo[]>('/organizacao/atribuicoes');
}

export async function orgAtribuicaoCreate(body: {
  utilizador_id: string;
  papel_slug: string;
  temporada_id?: string;
  data_inicio: string;
  scopes?: Record<string, unknown>;
}) {
  return apiRequest<{ id: string }>('/organizacao/atribuicoes', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function orgAtribuicaoRevogar(id: string) {
  return apiRequest<{ id: string }>(`/organizacao/atribuicoes/${id}`, {
    method: 'DELETE',
  });
}

export async function orgVisaoGlobalGet() {
  return apiRequest<VisaoGlobal>('/organizacao/visao-global');
}

export async function orgOperadoresBarList() {
  return apiRequest<Array<{ id: string; nome: string; email: string }>>(
    '/organizacao/operadores-bar',
  );
}

export async function temporadasList() {
  return apiRequest<Array<{ id: string; nome: string; activa: boolean; estado: string }>>(
    '/temporadas',
  );
}

export async function temporadaAbrirDryRun(body: {
  nome: string;
  data_inicio: string;
  data_fim?: string;
}) {
  return apiRequest<{ simulacao_id: string; resumo: unknown }>(
    '/temporadas/abrir/dry-run',
    { method: 'POST', body: JSON.stringify(body) },
  );
}

export async function temporadaAbrir(body: {
  nome: string;
  data_inicio: string;
  simulacao_id: string;
}) {
  return apiRequest<{ temporada_id: string; nome: string }>('/temporadas/abrir', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export type EventoAuditoria = {
  id: string;
  timestamp: string;
  tipo_evento: string;
  entidade_alvo?: string | null;
  actor: { email: string; nome: string };
};

export async function auditoriaList(params?: {
  tipo_evento?: string;
  actor_id?: string;
  desde?: string;
  ate?: string;
  pagina?: number;
  limite?: number;
}) {
  const q = new URLSearchParams();
  if (params?.tipo_evento) q.set('tipo_evento', params.tipo_evento);
  if (params?.actor_id) q.set('actor_id', params.actor_id);
  if (params?.desde) q.set('desde', params.desde);
  if (params?.ate) q.set('ate', params.ate);
  if (params?.pagina) q.set('pagina', String(params.pagina));
  if (params?.limite) q.set('limite', String(params.limite));
  const suffix = q.toString() ? `?${q}` : '';
  return apiRequest<EventoAuditoria[]>(`/admin/auditoria${suffix}`) as Promise<
    ApiSuccessEnvelope<EventoAuditoria[]> & {
      meta: { total: number; pagina: number; limite: number; total_paginas: number };
      facetas: {
        tipos_evento: Array<{ tipo_evento: string; total: number }>;
        actores: Array<{ actor_id: string; email: string; nome: string; total: number }>;
      };
    }
  >;
}

export async function auditoriaExportar(params?: {
  tipo_evento?: string;
  desde?: string;
  ate?: string;
}) {
  const q = new URLSearchParams();
  if (params?.tipo_evento) q.set('tipo_evento', params.tipo_evento);
  if (params?.desde) q.set('desde', params.desde);
  if (params?.ate) q.set('ate', params.ate);
  const suffix = q.toString() ? `?${q}` : '';
  return apiRequest<{
    exportado_em: string;
    total: number;
    eventos: EventoAuditoria[];
  }>(`/admin/auditoria/exportar${suffix}`);
}

export async function backupsEstadoGet() {
  return apiRequest<{
    ultimo_backup: {
      concluido_em: string;
      estado: string;
      tamanho_bytes: number;
    } | null;
    proximo_agendado: string | null;
    nota_academica?: string;
  }>('/admin/backups/estado');
}
