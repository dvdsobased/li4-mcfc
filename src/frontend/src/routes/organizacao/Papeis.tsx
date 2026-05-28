import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { orgPapeisList } from '@/features/organizacao/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-ORG-01 */
export default function Papeis() {
  const [lista, setLista] = useState<Awaited<ReturnType<typeof orgPapeisList>>['dados']>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const res = await orgPapeisList();
      setLista(res.dados);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar papéis.');
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return (
    <div className="max-w-3xl">
      <PageHeader eyebrow="UI-ORG-01" title="Papéis do clube" />
      {erro && <p className="text-sm text-state-error mb-4" role="alert">{erro}</p>}
      <ul className="rounded-lg border border-line-soft divide-y divide-line-soft">
        {lista.map((p) => (
          <li key={p.id} className="p-4" data-testid={`papel-${p.slug}`}>
            <div className="font-semibold">{p.nome}</div>
            <div className="text-xs text-ink-muted font-mono">{p.slug}</div>
            <div className="text-sm text-ink-muted mt-1">
              {p.capabilities.length} capabilities
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
