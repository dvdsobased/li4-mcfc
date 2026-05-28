import type { McfcContexto } from '@/types/api';

/** Rótulo legível do contexto activo (UI-SHL-03 / topbar). */
export function formatContextoLabel(contexto: McfcContexto): string {
  const partes: string[] = [];
  if (contexto.global) {
    partes.push('Instituição');
  }
  if (contexto.temporada_id) {
    partes.push('Temporada demo');
  }
  if (contexto.escalao_id) {
    partes.push('Sub-15');
  }
  if (contexto.contexto_pagamento_id) {
    partes.push('Quotas');
  }
  return partes.length > 0 ? partes.join(' · ') : 'Definir contexto';
}
