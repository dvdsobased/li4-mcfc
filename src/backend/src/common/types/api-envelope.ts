export interface ApiErrorBody {
  codigo: string;
  mensagem: string;
  detalhes?: unknown[];
}

export interface ApiErrorEnvelope {
  sucesso: false;
  dados: null;
  erro: ApiErrorBody;
}

export interface ApiSuccessEnvelope<T> {
  sucesso: true;
  dados: T;
  meta?: Record<string, unknown>;
}

export type McfcContexto = {
  temporada_id?: string;
  area_id?: string;
  escalao_id?: string;
  contexto_pagamento_id?: string;
  global?: boolean;
};

export type JwtPayload = {
  sub: string;
  email: string;
};
