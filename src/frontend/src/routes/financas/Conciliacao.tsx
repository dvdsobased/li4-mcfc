import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { finConciliacaoList } from '@/features/financeiro/api';
import type { ItemConciliacaoResumo } from '@/features/financeiro/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-FIN-05 */
export default function Conciliacao() {
  const [itens, setItens] = useState<ItemConciliacaoResumo[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const res = await finConciliacaoList('pendente');
      setItens(res.dados);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro na fila.');
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return (
    <div className="max-w-4xl">
      <PageHeader eyebrow="UI-FIN-05" title="Fila de conciliação" />
      {erro && <p className="text-sm text-state-error mb-4" role="alert">{erro}</p>}
      <div className="rounded-lg border border-line-soft divide-y divide-line-soft">
        {itens.map((i) => (
          <Link
            key={i.id}
            to={`/financas/conciliacao/${i.id}`}
            className="p-4 flex justify-between hover:bg-surface-muted block"
            data-testid={`conc-item-${i.id}`}
          >
            <div>
              <div className="font-semibold">{i.rotulo_origem ?? i.origem_tipo}</div>
              <div className="text-sm text-ink-muted">{i.estado}</div>
            </div>
            <span className="font-mono font-bold">{i.valor} €</span>
          </Link>
        ))}
        {itens.length === 0 && (
          <p className="p-4 text-sm text-ink-muted">Sem itens pendentes.</p>
        )}
      </div>
    </div>
  );
}
