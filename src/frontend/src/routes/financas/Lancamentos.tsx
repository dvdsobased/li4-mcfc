import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/AuthProvider';
import { finLancamentoCreate, finLancamentosList } from '@/features/financeiro/api';
import { ApiClientError } from '@/lib/api-client';
import {
  CATEGORIA_QUOTAS_SEED_ID,
  CENTRO_CLUBE_SEED_ID,
  CONTA_SOCIO_SEED_ID,
  TEMPORADA_SEED_ID,
} from '@/lib/mcfc-contexto';

/** UI-FIN-03 */
export default function Lancamentos() {
  const { confirmContexto } = useAuth();
  const [lista, setLista] = useState<Awaited<ReturnType<typeof finLancamentosList>>['dados']>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const res = await finLancamentosList();
      setLista(res.dados);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar.');
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function criarDemo() {
    setErro(null);
    setMsg(null);
    try {
      await confirmContexto({ temporada_id: TEMPORADA_SEED_ID });
      const res = await finLancamentoCreate({
        valor: '12.50',
        sentido: 'receita',
        categoria_id: CATEGORIA_QUOTAS_SEED_ID,
        centro_custo_id: CENTRO_CLUBE_SEED_ID,
        conta_corrente_id: CONTA_SOCIO_SEED_ID,
        descricao: 'Lançamento demo UI',
      });
      setMsg(`Criado ${res.dados.id}`);
      await carregar();
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao criar.');
    }
  }

  return (
    <div className="max-w-4xl">
      <PageHeader
        eyebrow="UI-FIN-03"
        title="Lançamentos"
        actions={
          <Button type="button" onClick={() => void criarDemo()} data-testid="fin-criar-lancamento">
            Novo lançamento
          </Button>
        }
      />
      {erro && <p className="text-sm text-state-error mb-4" role="alert">{erro}</p>}
      {msg && <p className="text-sm text-state-success mb-4">{msg}</p>}
      <div className="rounded-lg border border-line-soft divide-y divide-line-soft">
        {lista.map((l) => (
          <div
            key={l.id}
            className="p-4 flex justify-between items-center gap-3"
            data-testid={`lanc-${l.id}`}
          >
            <div>
              <div className="font-semibold">{l.descricao ?? l.categoria_codigo}</div>
              <div className="text-sm text-ink-muted">
                {l.sentido} · {l.estado_ciclo}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold">{l.montante} €</span>
              {l.estado_ciclo === 'pendente' && (
                <Link
                  to={`/financas/lancamentos/${l.id}/validar`}
                  className="text-sm text-brand"
                >
                  Validar
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
