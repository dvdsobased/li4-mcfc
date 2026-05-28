import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { pagamentosList } from '@/features/pagamentos/api';
import { ApiClientError } from '@/lib/api-client';
import type { PagamentoResumo } from '@/types/api';

const ESTADO_LABEL: Record<string, string> = {
  aguarda_validacao: 'Aguarda validação',
  validado: 'Validado',
  rejeitado: 'Rejeitado',
  entregue: 'Entregue',
  recebido_tesoureiro: 'Recebido',
};

function eur(valor: string) {
  const n = Number.parseFloat(valor);
  return Number.isFinite(n)
    ? new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(n)
    : valor;
}

/** UI-PAG-01 — Listagem global de pagamentos. */
export default function ListarPagamentos() {
  const [lista, setLista] = useState<PagamentoResumo[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const res = await pagamentosList();
      setLista(res.dados);
    } catch (e) {
      setErro(
        e instanceof ApiClientError ? e.message : 'Erro ao carregar pagamentos.',
      );
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return (
    <div className="max-w-4xl">
      <PageHeader eyebrow="UI-PAG-01" title="Pagamentos" description="Listagem global" />
      {erro && (
        <p className="text-sm text-state-error mb-4" role="alert">
          {erro}
        </p>
      )}
      <div className="rounded-lg border border-line-soft divide-y divide-line-soft">
        {lista.map((p) => (
          <div key={p.id} className="p-4 flex justify-between gap-3" data-testid={`pag-list-${p.id}`}>
            <div>
              <div className="font-semibold">{p.pagador.nome}</div>
              <div className="text-sm text-ink-muted">
                {ESTADO_LABEL[p.estado] ?? p.estado} · {p.canal}
              </div>
            </div>
            <span className="font-mono font-bold tabular-nums">{eur(p.valor)}</span>
          </div>
        ))}
        {lista.length === 0 && (
          <p className="p-4 text-ink-muted text-sm">Sem pagamentos.</p>
        )}
      </div>
    </div>
  );
}
