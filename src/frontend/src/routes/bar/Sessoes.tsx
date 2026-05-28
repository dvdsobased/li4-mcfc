import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/AuthProvider';
import { barSessaoCreate, barSessoesList } from '@/features/bar/api';
import type { SessaoBarResumo } from '@/features/bar/api';
import { ApiClientError } from '@/lib/api-client';
import { EVENTO_JOGO_SEED_ID, TEMPORADA_SEED_ID } from '@/lib/mcfc-contexto';
import { eur } from '@/lib/utils';

/** UI-BAR-01 — Lista de sessões de bar. UC-BAR-01 */
export default function BarSessoes() {
  const { confirmContexto } = useAuth();
  const [sessoes, setSessoes] = useState<SessaoBarResumo[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [aAbrir, setAAbrir] = useState(false);

  const carregar = useCallback(async () => {
    setErro(null);
    const res = await barSessoesList();
    setSessoes(res.dados);
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        await confirmContexto({ temporada_id: TEMPORADA_SEED_ID });
        await carregar();
      } catch (e) {
        setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar sessões.');
      }
    })();
  }, [carregar, confirmContexto]);

  async function abrirSessao() {
    setAAbrir(true);
    setErro(null);
    try {
      const res = await barSessaoCreate({
        fundo_maneio: '50.00',
        evento_campo_id: EVENTO_JOGO_SEED_ID,
      });
      await carregar();
      window.location.assign(`/bar/sessoes/${res.dados.id}`);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Não foi possível abrir sessão.');
    } finally {
      setAAbrir(false);
    }
  }

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <PageHeader
        eyebrow="UI-BAR-01"
        title="Sessões de bar"
        description="As suas sessões de operação no bar."
      />

      {erro && (
        <p className="text-sm text-state-error" role="alert">
          {erro}
        </p>
      )}

      <Button
        type="button"
        className="w-full"
        disabled={aAbrir}
        data-testid="bar-abrir-sessao"
        onClick={() => void abrirSessao()}
      >
        <Plus className="size-4" /> Abrir nova sessão
      </Button>

      <ul className="space-y-3">
        {sessoes.map((s) => (
          <li key={s.id}>
            <Link
              to={`/bar/sessoes/${s.id}`}
              className="block rounded-lg border border-line-soft p-4 hover:border-mcfc-blue"
              data-testid={`bar-sessao-${s.id}`}
            >
              <div className="flex justify-between text-sm">
                <span className="font-mono text-xs text-ink-muted">{s.id.slice(0, 8)}…</span>
                <EstadoBadge estado={s.estado} />
              </div>
              <p className="text-sm font-semibold mt-2">
                Receita est. {eur(Number(s.receita_estimada))} · Despesas{' '}
                {eur(Number(s.total_despesas))}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EstadoBadge({ estado }: { estado: SessaoBarResumo['estado'] }) {
  if (estado === 'aberta') {
    return <span className="text-mcfc-green text-xs font-medium">Aberta</span>;
  }
  if (estado === 'fechada') {
    return <span className="text-amber-700 text-xs font-medium">Fechada</span>;
  }
  return <span className="text-mcfc-blue text-xs font-medium">Conciliada</span>;
}
