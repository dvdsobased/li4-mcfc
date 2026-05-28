import { McfcContexto } from '../types/api-envelope';

export function parseMcfcContextoHeader(
  raw: string | undefined,
): McfcContexto | undefined {
  if (!raw?.trim()) {
    return undefined;
  }
  try {
    const decoded = decodeURIComponent(raw);
    return JSON.parse(decoded) as McfcContexto;
  } catch {
    try {
      return JSON.parse(raw) as McfcContexto;
    } catch {
      return undefined;
    }
  }
}

export function mergeContexto(
  persisted: McfcContexto,
  header?: McfcContexto,
): McfcContexto {
  if (!header || Object.keys(header).length === 0) {
    return persisted;
  }
  return { ...persisted, ...header };
}

export function scopesMatch(
  atribuicaoScopes: Record<string, unknown>,
  contexto: McfcContexto,
): boolean {
  if (contexto.global === true) {
    return true;
  }
  const entries = Object.entries(atribuicaoScopes).filter(
    ([, v]) => v !== null && v !== undefined,
  );
  if (entries.length === 0) {
    return true;
  }
  return entries.every(([key, value]) => {
    const ctxKey = key.replace(/_id$/, '_id');
    const ctxValue = (contexto as Record<string, unknown>)[ctxKey];
    return ctxValue === undefined || ctxValue === value;
  });
}
