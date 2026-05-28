import type { McfcContexto } from '@/types/api';

/** Serializa contexto para o header X-MCFC-Contexto (alinhado ao backend). */
export function serializeMcfcContextoHeader(contexto: McfcContexto): string {
  return encodeURIComponent(JSON.stringify(contexto));
}

export function parseMcfcContextoHeader(raw: string | null): McfcContexto | null {
  if (!raw?.trim()) {
    return null;
  }
  try {
    const decoded = decodeURIComponent(raw);
    return JSON.parse(decoded) as McfcContexto;
  } catch {
    try {
      return JSON.parse(raw) as McfcContexto;
    } catch {
      return null;
    }
  }
}

export const TEMPORADA_SEED_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
export const CONTEXTO_QUOTAS_SEED_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
export const PAGADOR_SOCIO_SEED_ID = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
export const ESCALAO_SEED_ID = '22222222-2222-4222-8222-222222222222';
export const EVENTO_JOGO_SEED_ID = '66666666-6666-4666-8666-666666666666';

export const CATEGORIA_QUOTAS_SEED_ID = '88888888-8888-4888-8888-888888888881';
export const CENTRO_CLUBE_SEED_ID = '88888888-8888-4888-8888-888888888882';
export const CONTA_SOCIO_SEED_ID = '88888888-8888-4888-8888-888888888885';
export const LANC_PENDENTE_SEED_ID = '88888888-8888-4888-8888-888888888886';

export function hasContextoCompleto(contexto: McfcContexto | null | undefined): boolean {
  return Boolean(contexto?.temporada_id);
}
