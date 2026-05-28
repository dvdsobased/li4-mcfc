import { apiRequest } from '@/lib/api-client';
import type { McfcContexto, SessaoDados } from '@/types/api';

export type MagicLinkSolicitarDados = {
  dev_token?: string;
} | null;

export async function authMagicLinkSolicitar(email: string) {
  return apiRequest<MagicLinkSolicitarDados>('/auth/magic-link/solicitar', {
    method: 'POST',
    body: { email },
    skipAuth: true,
  });
}

export async function authMagicLinkVerificar(token: string) {
  return apiRequest<SessaoDados>('/auth/magic-link/verificar', {
    method: 'POST',
    body: { token },
    skipAuth: true,
  });
}

export async function authSessaoGet(token: string, contexto: McfcContexto) {
  return apiRequest<SessaoDados>('/auth/sessao', {
    token,
    contexto,
  });
}

export async function authContextoActivoPut(token: string, contexto: McfcContexto) {
  return apiRequest<McfcContexto>('/auth/contexto-activo', {
    method: 'PUT',
    body: contexto,
    token,
    contexto: {},
  });
}
