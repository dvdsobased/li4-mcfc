import { BadRequestException } from '@nestjs/common';

export type PayloadTatico = {
  versao_schema: number;
  pecas: Array<{
    id: string;
    tipo_slug: string;
    pos_x: number;
    pos_y: number;
    rotacao?: number;
    label?: string | null;
    cor?: string | null;
  }>;
  setas: Array<{
    id: string;
    tipo_slug: string;
    pontos: Array<{ x: number; y: number }>;
    traco?: string;
    cor?: string | null;
    label?: string | null;
  }>;
  anotacoes?: Array<{
    id: string;
    pos_x: number;
    pos_y: number;
    texto: string;
    cor?: string | null;
  }>;
};

const EMPTY_PAYLOAD: PayloadTatico = {
  versao_schema: 1,
  pecas: [],
  setas: [],
  anotacoes: [],
};

export function emptyPayloadTatico(): PayloadTatico {
  return structuredClone(EMPTY_PAYLOAD);
}

export function validarPayloadTatico(raw: unknown): PayloadTatico {
  if (raw === null || raw === undefined) {
    return emptyPayloadTatico();
  }
  if (typeof raw !== 'object' || Array.isArray(raw)) {
    throw payloadError('Payload deve ser um objecto JSON.');
  }
  const o = raw as Record<string, unknown>;
  if (o.versao_schema !== 1) {
    throw payloadError('versao_schema deve ser 1.');
  }
  if (!Array.isArray(o.pecas) || !Array.isArray(o.setas)) {
    throw payloadError('pecas e setas são obrigatórios (arrays).');
  }

  const pecas = o.pecas.map((p, i) => validarPeca(p, i));
  const setas = o.setas.map((s, i) => validarSeta(s, i));
  const anotacoes = Array.isArray(o.anotacoes)
    ? o.anotacoes.map((a, i) => validarAnotacao(a, i))
    : [];

  return {
    versao_schema: 1,
    pecas,
    setas,
    anotacoes,
  };
}

function validarPeca(raw: unknown, index: number) {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw payloadError(`pecas[${index}] inválida.`);
  }
  const p = raw as Record<string, unknown>;
  const pos_x = numCoord(p.pos_x, `pecas[${index}].pos_x`);
  const pos_y = numCoord(p.pos_y, `pecas[${index}].pos_y`);
  if (typeof p.id !== 'string' || typeof p.tipo_slug !== 'string') {
    throw payloadError(`pecas[${index}] requer id e tipo_slug.`);
  }
  const rotacao =
    p.rotacao === undefined ? 0 : numRotacao(p.rotacao, `pecas[${index}].rotacao`);
  return {
    id: p.id,
    tipo_slug: p.tipo_slug,
    pos_x,
    pos_y,
    rotacao,
    label: typeof p.label === 'string' ? p.label : null,
    cor: typeof p.cor === 'string' ? p.cor : null,
  };
}

function validarSeta(raw: unknown, index: number) {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw payloadError(`setas[${index}] inválida.`);
  }
  const s = raw as Record<string, unknown>;
  if (typeof s.id !== 'string' || typeof s.tipo_slug !== 'string') {
    throw payloadError(`setas[${index}] requer id e tipo_slug.`);
  }
  if (!Array.isArray(s.pontos) || s.pontos.length < 2) {
    throw payloadError(`setas[${index}] requer pelo menos 2 pontos.`);
  }
  const pontos = s.pontos.map((pt, j) => {
    if (typeof pt !== 'object' || pt === null || Array.isArray(pt)) {
      throw payloadError(`setas[${index}].pontos[${j}] inválido.`);
    }
    const p = pt as Record<string, unknown>;
    return {
      x: numCoord(p.x, `setas[${index}].pontos[${j}].x`),
      y: numCoord(p.y, `setas[${index}].pontos[${j}].y`),
    };
  });
  return {
    id: s.id,
    tipo_slug: s.tipo_slug,
    pontos,
    traco: typeof s.traco === 'string' ? s.traco : 'continuo',
    cor: typeof s.cor === 'string' ? s.cor : null,
    label: typeof s.label === 'string' ? s.label : null,
  };
}

function validarAnotacao(raw: unknown, index: number) {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw payloadError(`anotacoes[${index}] inválida.`);
  }
  const a = raw as Record<string, unknown>;
  if (typeof a.id !== 'string' || typeof a.texto !== 'string') {
    throw payloadError(`anotacoes[${index}] requer id e texto.`);
  }
  return {
    id: a.id,
    pos_x: numCoord(a.pos_x, `anotacoes[${index}].pos_x`),
    pos_y: numCoord(a.pos_y, `anotacoes[${index}].pos_y`),
    texto: a.texto,
    cor: typeof a.cor === 'string' ? a.cor : null,
  };
}

function numCoord(value: unknown, field: string): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100) {
    throw payloadError(`${field} deve estar entre 0 e 100.`);
  }
  return n;
}

function numRotacao(value: unknown, field: string): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 359) {
    throw payloadError(`${field} deve estar entre 0 e 359.`);
  }
  return Math.round(n);
}

function payloadError(mensagem: string): never {
  throw new BadRequestException({
    codigo: 'VALIDATION_ERROR',
    mensagem,
    detalhes: [],
  });
}
