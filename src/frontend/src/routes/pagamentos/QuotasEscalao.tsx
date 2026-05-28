import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import {
  pagamentosQuotasEscalao,
  type QuotasEscalaoDashboard,
} from '@/features/pagamentos/api';
import { useAuth } from '@/features/auth/AuthProvider';
import { ApiClientError } from '@/lib/api-client';
import { ESCALAO_SEED_ID, TEMPORADA_SEED_ID } from '@/lib/mcfc-contexto';

const SEMAFORO_LABEL: Record<string, string> = {
  em_dia: 'Em dia',
  pendente: 'Pendente',
  atraso: 'Em atraso',
};

/** UI-PAG-05 · UC-PAG-04 — Dashboard quotas/MBWay do escalão (treinador). */
export default function QuotasEscalao() {
  const { confirmContexto } = useAuth();
  const [dash, setDash] = useState<QuotasEscalaoDashboard | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    const res = await pagamentosQuotasEscalao();
    setDash(res.dados);
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        await confirmContexto({
          temporada_id: TEMPORADA_SEED_ID,
          escalao_id: ESCALAO_SEED_ID,
        });
        await carregar();
      } catch (e) {
        setErro(
          e instanceof ApiClientError
            ? e.message
            : 'Não foi possível carregar o dashboard.',
        );
      }
    })();
  }, [confirmContexto, carregar]);

  return (
    <div className="max-w-4xl" data-testid="pag-quotas-escalao">
      <PageHeader
        eyebrow="UI-PAG-05 · UC-PAG-04"
        title="Quotas do escalão"
        description={
          dash
            ? `${dash.escalao_nome} · ${dash.contexto}`
            : 'Estado de pagamentos por atleta (RF-PAG-49).'
        }
      />
      {erro && (
        <p className="text-sm text-state-error mb-4" role="alert">
          {erro}
        </p>
      )}
      <div className="rounded-lg border border-line-soft divide-y divide-line-soft">
        {dash?.linhas.map((l) => (
          <div key={l.atleta_id} className="p-4 flex justify-between gap-3">
            <div>
              <div className="font-semibold">{l.nome}</div>
              <div className="text-sm text-ink-muted">
                {SEMAFORO_LABEL[l.semaforo] ?? l.semaforo}
                {l.ultimo_estado ? ` · ${l.ultimo_estado}` : ''}
              </div>
            </div>
            {l.ultimo_valor && (
              <span className="font-mono font-bold tabular-nums">{l.ultimo_valor} €</span>
            )}
          </div>
        ))}
        {dash && dash.linhas.length === 0 && (
          <p className="p-4 text-ink-muted text-sm">Sem atletas no plantel.</p>
        )}
      </div>
    </div>
  );
}
