import { serializeMcfcContextoHeader } from '@/lib/mcfc-contexto';
import { readAccessToken, readContexto } from '@/lib/auth-storage';
import type { ApiErrorEnvelope, ApiSuccessEnvelope, McfcContexto } from '@/types/api';

export class ApiClientError extends Error {
  readonly codigo: string;
  readonly status: number;

  constructor(message: string, codigo: string, status: number) {
    super(message);
    this.name = 'ApiClientError';
    this.codigo = codigo;
    this.status = status;
  }
}

const baseUrl = import.meta.env.VITE_API_URL ?? '/api/v1';

export type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  contexto?: McfcContexto | null;
  skipAuth?: boolean;
};

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiSuccessEnvelope<T>> {
  const {
    method = 'GET',
    body,
    token = options.skipAuth ? null : readAccessToken(),
    contexto = readContexto(),
  } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (contexto && Object.keys(contexto).length > 0) {
    headers['X-MCFC-Contexto'] = serializeMcfcContextoHeader(contexto);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = (await response.json()) as ApiSuccessEnvelope<T> | ApiErrorEnvelope;

  if (!response.ok || payload.sucesso === false) {
    const erro =
      payload.sucesso === false
        ? payload.erro
        : { codigo: 'HTTP_ERROR', mensagem: 'Pedido falhou.' };
    throw new ApiClientError(
      erro.mensagem ?? 'Pedido falhou.',
      erro.codigo ?? 'HTTP_ERROR',
      response.status,
    );
  }

  return payload;
}

export async function apiFormData<T>(
  path: string,
  formData: FormData,
  options: Omit<RequestOptions, 'body' | 'method'> = {},
): Promise<ApiSuccessEnvelope<T>> {
  const {
    token = options.skipAuth ? null : readAccessToken(),
    contexto = readContexto(),
  } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (contexto && Object.keys(contexto).length > 0) {
    headers['X-MCFC-Contexto'] = serializeMcfcContextoHeader(contexto);
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers,
    body: formData,
  });

  const payload = (await response.json()) as ApiSuccessEnvelope<T> | ApiErrorEnvelope;

  if (!response.ok || payload.sucesso === false) {
    const erro =
      payload.sucesso === false
        ? payload.erro
        : { codigo: 'HTTP_ERROR', mensagem: 'Pedido falhou.' };
    throw new ApiClientError(
      erro.mensagem ?? 'Pedido falhou.',
      erro.codigo ?? 'HTTP_ERROR',
      response.status,
    );
  }

  return payload;
}
