import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { finContaGet } from '@/features/financeiro/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-FIN-02 */
export default function ContaDetalhe() {
  const { id } = useParams<{ id: string }>();
  const [conta, setConta] = useState<Awaited<ReturnType<typeof finContaGet>>['dados'] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (!id) return;
    try {
      const res = await finContaGet(id);
      setConta(res.dados);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Conta não encontrada.');
    }
  }, [id]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  if (!conta) {
    return <p className="text-ink-muted">{erro ?? 'A carregar…'}</p>;
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        eyebrow="UI-FIN-02"
        title={conta.pessoa_nome}
        description={`Saldo: ${conta.saldo} €`}
      />
      <Link to="/financas/contas" className="text-sm text-brand mb-4 inline-block">
        ← Contas
      </Link>
      <ul className="rounded-lg border border-line-soft divide-y divide-line-soft">
        {conta.lancamentos.map((l) => (
          <li key={l.id} className="p-3 text-sm flex justify-between">
            <span>{l.descricao ?? l.categoria_codigo}</span>
            <span>
              {l.montante} € · {l.estado_ciclo}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
