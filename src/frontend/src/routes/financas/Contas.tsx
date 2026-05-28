import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { finContasList } from '@/features/financeiro/api';
import { ApiClientError } from '@/lib/api-client';

function eur(valor: string) {
  const n = Number.parseFloat(valor);
  return Number.isFinite(n)
    ? new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(n)
    : valor;
}

/** UI-FIN-01 */
export default function Contas() {
  const [lista, setLista] = useState<Awaited<ReturnType<typeof finContasList>>['dados']>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const res = await finContasList();
      setLista(res.dados);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar contas.');
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return (
    <div className="max-w-4xl">
      <PageHeader eyebrow="UI-FIN-01" title="Contas correntes" />
      {erro && <p className="text-sm text-state-error mb-4" role="alert">{erro}</p>}
      <div className="rounded-lg border border-line-soft divide-y divide-line-soft">
        {lista.map((c) => (
          <Link
            key={c.id}
            to={`/financas/contas/${c.id}`}
            className="p-4 flex justify-between gap-3 hover:bg-surface-muted block"
            data-testid={`conta-${c.id}`}
          >
            <div>
              <div className="font-semibold">{c.pessoa_nome}</div>
              <div className="text-sm text-ink-muted">{c.tipo_regime}</div>
            </div>
            <span className="font-mono font-bold tabular-nums">{eur(c.saldo)}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
