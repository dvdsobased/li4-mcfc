import { useCallback, useEffect, useState } from 'react';
import { Calendar, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { useAuth } from '@/features/auth/AuthProvider';
import { campoEventosList } from '@/features/campo/api';
import { ApiClientError } from '@/lib/api-client';
import { readContexto } from '@/lib/auth-storage';
import { ESCALAO_SEED_ID, TEMPORADA_SEED_ID } from '@/lib/mcfc-contexto';
import { dataPT, horaPT } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { EventoCampoResumo } from '@/types/api';

const TIPO_LABEL: Record<string, string> = {
  treino: 'Treino',
  jogo: 'Jogo',
  outro: 'Outro',
};

const TIPO_TOM: Record<string, string> = {
  treino: 'bg-mcfc-green-soft text-mcfc-green-deep',
  jogo: 'bg-mcfc-blue-tint text-mcfc-blue-deep',
  outro: 'bg-muted text-ink-muted',
};

/** UI-OPC-01 — Lista de eventos de campo. UC-OPC-01 */
export default function Eventos() {
  const { confirmContexto } = useAuth();
  const [aIniciar, setAIniciar] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [eventos, setEventos] = useState<EventoCampoResumo[]>([]);

  const garantirContextoOpc = useCallback(async () => {
    const actual = readContexto();
    if (actual?.escalao_id) {
      return;
    }
    await confirmContexto({
      temporada_id: TEMPORADA_SEED_ID,
      escalao_id: ESCALAO_SEED_ID,
    });
  }, [confirmContexto]);

  const carregar = useCallback(async () => {
    setErro(null);
    const res = await campoEventosList();
    setEventos(res.dados);
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        await garantirContextoOpc();
        await carregar();
      } catch (e) {
        setErro(
          e instanceof ApiClientError
            ? e.message
            : e instanceof Error
              ? e.message
              : 'Não foi possível carregar eventos.',
        );
      } finally {
        setAIniciar(false);
      }
    })();
  }, [garantirContextoOpc, carregar]);

  return (
    <div className="max-w-6xl">
      <PageHeader
        eyebrow="UI-OPC-01"
        title="Eventos de campo"
        description="Treinos e jogos do escalão Sub-15 Iniciados — temporada 2025/26."
      />
      <div>
        {aIniciar && (
          <p className="text-ink-muted" role="status">
            A carregar eventos…
          </p>
        )}

        {erro && (
          <p className="text-sm text-state-error mb-4" role="alert">
            {erro}
          </p>
        )}

        {!aIniciar && eventos.length === 0 && (
          <p className="text-ink-muted" data-testid="eventos-vazio">
            Sem eventos no escalão activo.
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {eventos.map((e) => (
            <article
              key={e.id}
              className="rounded-lg border border-line-soft bg-surface-paper p-5 space-y-3 shadow-(--shadow-card)"
              data-testid={`evento-card-${e.id}`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={[
                    'text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded',
                    TIPO_TOM[e.discriminador] ?? TIPO_TOM.outro,
                  ].join(' ')}
                >
                  {TIPO_LABEL[e.discriminador] ?? e.tipo_nome ?? e.tipo_slug}
                </span>
                <span className="font-mono text-[11px] text-ink-muted">{e.id.slice(0, 8)}</span>
              </div>

              <h2 className="text-base font-bold text-mcfc-blue-deep">
                {e.titulo ?? e.tipo_nome}
              </h2>

              <div className="space-y-1.5 text-xs text-ink-body">
                <Linha
                  icon={<Calendar className="size-3.5" />}
                  valor={`${dataPT(e.data_hora)} · ${horaPT(e.data_hora)}`}
                />
                <Linha icon={<MapPin className="size-3.5" />} valor={e.local ?? '—'} />
                <Linha
                  icon={<Users className="size-3.5" />}
                  valor={
                    e.total_plantel !== undefined
                      ? `${e.total_plantel} no plantel`
                      : `${e.escalao_nome}`
                  }
                />
              </div>

              <div className="pt-3 border-t border-line-soft flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link to={`/campo/eventos/${e.id}`}>Detalhe</Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link to={`/campo/eventos/${e.id}/presencas`}>Presenças</Link>
                </Button>
                {e.discriminador === 'jogo' && (
                  <Button asChild variant="primary" size="sm" className="flex-1">
                    <Link to={`/campo/eventos/${e.id}/convocatoria`}>
                      Convocatória
                    </Link>
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function Linha({ icon, valor }: { icon: React.ReactNode; valor: string }) {
  return (
    <div className="flex items-center gap-2 text-ink-body">
      <span className="text-mcfc-blue-bright shrink-0">{icon}</span>
      <span className="truncate">{valor}</span>
    </div>
  );
}
