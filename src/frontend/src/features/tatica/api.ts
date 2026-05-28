import { apiRequest } from '@/lib/api-client';
import type { PayloadTatico } from '@/components/tatica/TacticalCanvas';

export type EsquemaTatico = {
  id: string;
  titulo: string;
  tipo_situacao: { id: string; slug: string; nome: string };
  adversario_label: string | null;
  visibilidade: string;
  evento_campo_id: string | null;
  payload: PayloadTatico;
};

export type Exercicio = {
  id: string;
  titulo: string;
  descricao: string | null;
  duracao_min: number | null;
  categoria: { id: string; slug: string; nome: string };
  foco: string | null;
  visibilidade: string;
  payload: PayloadTatico;
};

export function trnEsquemasList() {
  return apiRequest<EsquemaTatico[]>('/tatica/esquemas');
}

export function trnEsquemaGet(id: string) {
  return apiRequest<EsquemaTatico>(`/tatica/esquemas/${id}`);
}

export function trnEsquemaCreate(body: {
  titulo: string;
  tipo_situacao_id: string;
  payload?: PayloadTatico;
}) {
  return apiRequest<EsquemaTatico>('/tatica/esquemas', { method: 'POST', body });
}

export function trnEsquemaPatch(
  id: string,
  body: { titulo?: string; payload?: PayloadTatico },
) {
  return apiRequest<EsquemaTatico>(`/tatica/esquemas/${id}`, { method: 'PATCH', body });
}

export function trnExerciciosList() {
  return apiRequest<Exercicio[]>('/tatica/exercicios');
}

export function trnExercicioGet(id: string) {
  return apiRequest<Exercicio>(`/tatica/exercicios/${id}`);
}

export function trnExercicioCreate(body: {
  titulo: string;
  categoria_id: string;
  duracao_min?: number;
  payload?: PayloadTatico;
}) {
  return apiRequest<Exercicio>('/tatica/exercicios', { method: 'POST', body });
}

export function trnExercicioPatch(
  id: string,
  body: { titulo?: string; payload?: PayloadTatico; duracao_min?: number },
) {
  return apiRequest<Exercicio>(`/tatica/exercicios/${id}`, { method: 'PATCH', body });
}

export function campoEventoExerciciosList(eventoId: string) {
  return apiRequest<
    Array<{
      exercicio_id: string;
      posicao_sessao: number | null;
      exercicio: Exercicio;
    }>
  >(`/campo/eventos/${eventoId}/exercicios`);
}

export function campoEventoExerciciosAnexar(
  eventoId: string,
  exercicios: Array<{ exercicio_id: string; posicao_sessao?: number }>,
) {
  return apiRequest<unknown>(`/campo/eventos/${eventoId}/exercicios`, {
    method: 'POST',
    body: { exercicios },
  });
}
