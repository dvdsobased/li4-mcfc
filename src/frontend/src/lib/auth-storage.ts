import type { McfcContexto } from '@/types/api';

const TOKEN_KEY = 'mcfc_access_token';
const CONTEXTO_KEY = 'mcfc_contexto';

export function readAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function writeAccessToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAccessToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function readContexto(): McfcContexto | null {
  const raw = localStorage.getItem(CONTEXTO_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as McfcContexto;
  } catch {
    return null;
  }
}

export function writeContexto(contexto: McfcContexto): void {
  localStorage.setItem(CONTEXTO_KEY, JSON.stringify(contexto));
}

export function clearContexto(): void {
  localStorage.removeItem(CONTEXTO_KEY);
}

export function clearAuthStorage(): void {
  clearAccessToken();
  clearContexto();
}
