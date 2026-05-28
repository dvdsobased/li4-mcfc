import { apiRequest } from '@/lib/api-client';

export type ConfigInstancia = {
  id: string;
  nome_clube: string;
  logo_url: string | null;
  iban: string | null;
  morada: string | null;
  parametros_rigor: Record<string, unknown>;
  parametros_auditoria: Record<string, unknown>;
  parametros_backup: Record<string, unknown>;
};

export type FuncionalidadeOpcional = {
  id: string;
  slug: string;
  nome: string;
  descricao: string;
  impacto_operacional: string;
  modulo_afectado: string;
  activa: boolean;
  prioridade_mvp: string;
  default_activa: boolean;
};

export type CatalogosTatica = {
  tipos_peca: Array<{ id: string; slug: string; nome: string; cor_padrao?: string | null }>;
  tipos_seta: Array<{ id: string; slug: string; nome: string; traco_padrao: string }>;
  tipos_situacao: Array<{ id: string; slug: string; nome: string }>;
  categorias_exercicio: Array<{ id: string; slug: string; nome: string }>;
};

export function cfgInstanciaGet() {
  return apiRequest<ConfigInstancia>('/config/instancia');
}

export function cfgInstanciaPatch(body: Partial<ConfigInstancia>) {
  return apiRequest<ConfigInstancia>('/config/instancia', {
    method: 'PATCH',
    body,
  });
}

export function cfgFlagsList() {
  return apiRequest<FuncionalidadeOpcional[]>('/config/funcionalidades-opcionais');
}

export function cfgFlagsPatch(flags: Array<{ slug: string; activa: boolean }>) {
  return apiRequest<FuncionalidadeOpcional[]>('/config/funcionalidades-opcionais', {
    method: 'PATCH',
    body: { flags },
  });
}

export function cfgFlagsBarList() {
  return apiRequest<FuncionalidadeOpcional[]>('/config/funcionalidades-opcionais/bar');
}

export function cfgFlagsBarPatch(flags: Array<{ slug: string; activa: boolean }>) {
  return apiRequest<FuncionalidadeOpcional[]>('/config/funcionalidades-opcionais/bar', {
    method: 'PATCH',
    body: { flags },
  });
}

export function cfgCatalogosTaticaGet() {
  return apiRequest<CatalogosTatica>('/config/catalogos/tatica');
}

export function cfgBarGet() {
  return apiRequest<{ id: string; nome_estabelecimento: string; parametros: Record<string, unknown> }>(
    '/config/bar',
  );
}

export function cfgBarPatch(body: { nome_estabelecimento?: string; parametros?: Record<string, unknown> }) {
  return apiRequest<{ id: string; nome_estabelecimento: string; parametros: Record<string, unknown> }>(
    '/config/bar',
    { method: 'PATCH', body },
  );
}
