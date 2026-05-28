import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { orgOperadoresBarList } from '@/features/organizacao/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-ORG-06 */
export default function OperadoresBar() {
  const [lista, setLista] = useState<Awaited<ReturnType<typeof orgOperadoresBarList>>['dados']>([]);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    void orgOperadoresBarList()
      .then((res) => setLista(res.dados))
      .catch((e) =>
        setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar operadores.'),
      );
  }, []);

  return (
    <div className="max-w-3xl">
      <PageHeader eyebrow="UI-ORG-06" title="Operadores de bar" />
      {erro && <p className="text-sm text-state-error mb-4" role="alert">{erro}</p>}
      <ul className="rounded-lg border border-line-soft divide-y divide-line-soft">
        {lista.map((o) => (
          <li key={o.id} className="p-4">
            <div className="font-semibold">{o.nome}</div>
            <div className="text-sm text-ink-muted">{o.email}</div>
          </li>
        ))}
        {lista.length === 0 && !erro && (
          <li className="p-4 text-sm text-ink-muted">Nenhum operador registado.</li>
        )}
      </ul>
    </div>
  );
}
