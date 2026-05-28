import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { finConciliacaoList, finConciliacaoReconciliar } from '@/features/financeiro/api';
import type { ItemConciliacaoResumo } from '@/features/financeiro/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-FIN-06 */
export default function Reconciliar() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<ItemConciliacaoResumo | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (!id) return;
    try {
      const res = await finConciliacaoList();
      setItem(res.dados.find((i) => i.id === id) ?? null);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Item não encontrado.');
    }
  }, [id]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function reconciliar() {
    if (!id) return;
    setErro(null);
    try {
      await finConciliacaoReconciliar(id);
      void navigate('/financas/conciliacao');
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao reconciliar.');
    }
  }

  if (!item) {
    return <p className="text-ink-muted">{erro ?? 'A carregar…'}</p>;
  }

  return (
    <div className="max-w-lg">
      <PageHeader eyebrow="UI-FIN-06" title="Reconciliar" description={item.rotulo_origem} />
      <p className="text-2xl font-mono font-bold mb-4">{item.valor} €</p>
      {erro && <p className="text-sm text-state-error mb-4" role="alert">{erro}</p>}
      <Button type="button" onClick={() => void reconciliar()} data-testid="fin-reconciliar">
        Confirmar reconciliação
      </Button>
      <Link to="/financas/conciliacao" className="block mt-4 text-sm">
        ← Fila
      </Link>
    </div>
  );
}
