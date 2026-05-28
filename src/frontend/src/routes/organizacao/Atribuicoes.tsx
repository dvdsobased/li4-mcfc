import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { orgAtribuicoesList, orgAtribuicaoRevogar } from '@/features/organizacao/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-ORG-02 */
export default function Atribuicoes() {
  const [lista, setLista] = useState<Awaited<ReturnType<typeof orgAtribuicoesList>>['dados']>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const res = await orgAtribuicoesList();
      setLista(res.dados);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar atribuições.');
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function revogar(id: string) {
    try {
      await orgAtribuicaoRevogar(id);
      await carregar();
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao revogar.');
    }
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        eyebrow="UI-ORG-02"
        title="Atribuições"
        actions={
          <Button asChild variant="default">
            <Link to="/organizacao/atribuicoes/nova">Nova atribuição</Link>
          </Button>
        }
      />
      {erro && <p className="text-sm text-state-error mb-4" role="alert">{erro}</p>}
      <div className="rounded-lg border border-line-soft divide-y divide-line-soft">
        {lista.map((a) => (
          <div key={a.id} className="p-4 flex justify-between gap-3 items-start" data-testid={`atrib-${a.id}`}>
            <div>
              <div className="font-semibold">{a.utilizador_nome}</div>
              <div className="text-sm text-ink-muted">
                {a.papel_nome} · {a.utilizador_email}
              </div>
              <div className="text-xs text-ink-muted mt-1">
                {a.data_inicio}
                {a.data_fim ? ` → ${a.data_fim}` : ''}
                {a.activa ? ' · activa' : ' · inactiva'}
              </div>
            </div>
            {a.activa && (
              <Button type="button" variant="outline" size="sm" onClick={() => void revogar(a.id)}>
                Revogar
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
