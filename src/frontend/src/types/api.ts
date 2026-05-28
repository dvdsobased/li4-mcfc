export type ApiErrorBody = {
  codigo: string;
  mensagem: string;
  detalhes?: unknown[];
};

export type ApiErrorEnvelope = {
  sucesso: false;
  dados: null;
  erro: ApiErrorBody;
};

export type ApiSuccessEnvelope<T> = {
  sucesso: true;
  dados: T;
  meta?: Record<string, unknown>;
};

export type McfcContexto = {
  temporada_id?: string;
  area_id?: string;
  escalao_id?: string;
  contexto_pagamento_id?: string;
  global?: boolean;
};

export type UtilizadorSessao = {
  id: string;
  pessoa_id?: string;
  email: string;
  activo: boolean;
};

export type SessaoDados = {
  access_token?: string;
  utilizador: UtilizadorSessao;
  capabilities: string[];
  contexto_activo: McfcContexto;
};

export type ContextoPagamentoResumo = {
  id: string;
  slug: string;
  nome: string;
};

export type PagamentoResumo = {
  id: string;
  estado: string;
  valor: string;
  canal: string;
  comprovativo_url: string | null;
  periodo_referencia: string | null;
  motivo_rejeicao: string | null;
  contexto_pagamento_id: string;
  pagador: { id: string; nome: string };
};

export type EventoCampoResumo = {
  id: string;
  titulo: string | null;
  discriminador: string;
  data_hora: string;
  local: string | null;
  adversario: string | null;
  tipo_slug: string;
  tipo_nome?: string;
  total_plantel?: number;
  escalao_id?: string;
  escalao_nome: string;
};

export type PresencaAtletaResumo = {
  atleta_id: string;
  nome: string;
  numero_camisola: number | null;
  posicao: string | null;
  presente: boolean | null;
};

export type PresencasResposta = {
  evento: EventoCampoResumo;
  presencas: PresencaAtletaResumo[];
};

export type ItemConvocatoriaResumo = {
  atleta_id: string;
  nome: string;
  numero_camisola: number | null;
  posicao: string | null;
  convocado: boolean;
  confirmacao: 'pendente' | 'disponivel' | 'indisponivel';
  nota: string | null;
};

export type ConvocatoriaResposta = {
  id: string;
  evento_id: string;
  estado: 'rascunho' | 'publicada';
  publicada_em: string | null;
  mensagem: string | null;
  itens: ItemConvocatoriaResumo[];
  resumo: {
    convocados: number;
    confirmados: number;
    pendentes: number;
    indisponiveis: number;
  };
};

export type RelatorioFormacaoResposta = {
  escalao_id: string;
  escalao_nome: string;
  temporada_id: string;
  totais: { atletas: number; convocatorias_pendentes: number };
  atletas: Array<{
    atleta_id: string;
    nome: string;
    numero_camisola: number | null;
    estado_elegibilidade: string;
    presencas_registadas: number;
    presencas_presentes: number;
    taxa_presenca_pct: number | null;
  }>;
};

export type NavItemMenu = {
  id: string;
  rotulo: string;
  rota: string;
  capability: string;
  stub?: boolean;
};

export type NavGroupMenu = {
  id: string;
  rotulo: string;
  items: NavItemMenu[];
};

