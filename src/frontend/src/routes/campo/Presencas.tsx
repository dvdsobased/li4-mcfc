import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Link as LinkIcon, Save, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  campoEventoGet,
  campoPresencasList,
  campoPresencasPut,
} from '@/features/campo/api';
import { Jogo } from '@/layouts/Jogo';
import { ApiClientError } from '@/lib/api-client';
import { readContexto } from '@/lib/auth-storage';
import { ESCALAO_SEED_ID, TEMPORADA_SEED_ID } from '@/lib/mcfc-contexto';
import { horaPT } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { PresencaAtletaResumo } from '@/types/api';

/** UI-OPC-04 — Presenças em modo jogo. UC-OPC-01 */
export default function Presencas() {
  const { id: eventoId } = useParams<{ id: string }>();
  const { confirmContexto } = useAuth();
  const [aIniciar, setAIniciar] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tituloEvento, setTituloEvento] = useState('');
  const [atletas, setAtletas] = useState<PresencaAtletaResumo[]>([]);
  const [aGuardar, setAGuardar] = useState(false);
  const [guardado, setGuardado] = useState(false);

  const totais = useMemo(() => {
    const presentes = atletas.filter((a) => a.presente === true).length;
    const ausentes = atletas.filter((a) => a.presente === false).length;
    const sem = atletas.filter((a) => a.presente === null).length;
    return { presentes, ausentes, sem };
  }, [atletas]);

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
    if (!eventoId) {
      return;
    }
    setErro(null);
    const [eventoRes, presencasRes] = await Promise.all([
      campoEventoGet(eventoId),
      campoPresencasList(eventoId),
    ]);
    const ev = eventoRes.dados;
    setTituloEvento(`${ev.titulo ?? ev.tipo_slug} · ${horaPT(ev.data_hora)}`);
    setAtletas(presencasRes.dados.presencas);
  }, [eventoId]);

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
              : 'Não foi possível carregar presenças.',
        );
      } finally {
        setAIniciar(false);
      }
    })();
  }, [garantirContextoOpc, carregar]);

  function togglePresente(atletaId: string, presente: boolean) {
    setGuardado(false);
    setAtletas((prev) =>
      prev.map((a) => (a.atleta_id === atletaId ? { ...a, presente } : a)),
    );
  }

  async function handleGuardar() {
    if (!eventoId) {
      return;
    }
    setAGuardar(true);
    setErro(null);
    try {
      const payload = atletas
        .filter((a) => a.presente !== null)
        .map((a) => ({ atleta_id: a.atleta_id, presente: a.presente! }));
      const res = await campoPresencasPut(eventoId, payload);
      setAtletas(res.dados.presencas);
      setGuardado(true);
    } catch (e) {
      setErro(
        e instanceof ApiClientError
          ? e.message
          : 'Não foi possível guardar presenças.',
      );
    } finally {
      setAGuardar(false);
    }
  }

  if (!eventoId) {
    return null;
  }

  return (
    <Jogo evento={tituloEvento || 'Presenças'}>
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between text-white gap-4 flex-wrap">
          <div>
            <span className="text-stamp text-mcfc-blue-tint">UI-OPC-04</span>
            <h2 className="text-white text-lg font-bold">Presenças</h2>
            <div className="text-sm text-mcfc-blue-tint mt-0.5">
              Plantel — toque para marcar presente/ausente
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/campo/eventos"
              className="text-sm text-mcfc-blue-tint hover:text-white inline-flex items-center gap-1"
            >
              <LinkIcon className="size-4" /> Eventos
            </Link>
            <Button
              size="lg"
              disabled={aGuardar}
              data-testid="guardar-presencas"
              onClick={() => void handleGuardar()}
            >
              <Save className="size-4" /> {guardado ? 'Guardado' : 'Guardar'}
            </Button>
          </div>
        </div>

        {erro && (
          <p className="text-sm text-state-error-soft bg-state-error/20 rounded p-2" role="alert">
            {erro}
          </p>
        )}

        {aIniciar && (
          <p className="text-ink-muted" role="status">
            A carregar plantel…
          </p>
        )}

        <div className="grid grid-cols-3 gap-2 text-white">
          <Stat rotulo="Presentes" valor={totais.presentes} cor="bg-mcfc-green" />
          <Stat rotulo="Ausentes" valor={totais.ausentes} cor="bg-state-error" />
          <Stat rotulo="Sem marcação" valor={totais.sem} cor="bg-line-strong text-ink-strong" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {atletas.map((a) => (
            <div
              key={a.atleta_id}
              className="bg-surface-paper rounded-lg p-3 flex items-center gap-3 border border-line-soft"
              data-testid={`presenca-atleta-${a.atleta_id}`}
            >
              <div className="size-12 rounded-md bg-mcfc-blue text-white flex items-center justify-center font-mono font-bold text-lg shrink-0">
                {a.numero_camisola ?? '—'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-ink-strong text-sm truncate">{a.nome}</div>
                <div className="text-[11px] text-ink-muted">{a.posicao ?? '—'}</div>
                <span
                  className={[
                    'inline-block mt-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded',
                    a.presente === true
                      ? 'bg-mcfc-green-soft text-mcfc-green-deep'
                      : a.presente === false
                        ? 'bg-state-error-soft text-state-error'
                        : 'bg-muted text-ink-muted',
                  ].join(' ')}
                >
                  {a.presente === true
                    ? 'Presente'
                    : a.presente === false
                      ? 'Ausente'
                      : 'Sem marcação'}
                </span>
              </div>
              <div className="flex gap-1 shrink-0">
                <BtnPresenca
                  icone={<Check />}
                  rotulo="Presente"
                  cor="bg-mcfc-green hover:bg-mcfc-green-deep"
                  activo={a.presente === true}
                  onClick={() => togglePresente(a.atleta_id, true)}
                />
                <BtnPresenca
                  icone={<X />}
                  rotulo="Ausente"
                  cor="bg-state-error hover:bg-[#8f2e23]"
                  activo={a.presente === false}
                  onClick={() => togglePresente(a.atleta_id, false)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Jogo>
  );
}

function Stat({
  rotulo,
  valor,
  cor,
}: {
  rotulo: string;
  valor: number;
  cor: string;
}) {
  return (
    <div className={`${cor} rounded-md p-3 text-center shadow-(--shadow-card)`}>
      <div className="font-display text-2xl font-bold leading-none tabular-nums">{valor}</div>
      <div className="text-[10px] uppercase tracking-wider mt-1 opacity-90">{rotulo}</div>
    </div>
  );
}

function BtnPresenca({
  icone,
  rotulo,
  cor,
  activo,
  onClick,
}: {
  icone: React.ReactNode;
  rotulo: string;
  cor: string;
  activo: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      aria-pressed={activo}
      className={[
        'size-11 rounded-md flex items-center justify-center [&_svg]:size-5 transition-all',
        activo
          ? `${cor} text-white shadow-(--shadow-elevated) scale-105`
          : 'bg-muted text-ink-muted hover:bg-line-strong',
      ].join(' ')}
      onClick={onClick}
    >
      {icone}
    </button>
  );
}
