import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  campoBoleiaCreate,
  campoBoleiasList,
  type BoleiaResumo,
} from '@/features/campo/api';
import { ApiClientError } from '@/lib/api-client';
import { ESCALAO_SEED_ID, TEMPORADA_SEED_ID } from '@/lib/mcfc-contexto';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/** UI-OPC-06 — UC-OPC-06 coordenar boleias */
export default function Boleias() {
  const { id: eventoId } = useParams<{ id: string }>();
  const { confirmContexto } = useAuth();
  const [lista, setLista] = useState<BoleiaResumo[]>([]);
  const [lugares, setLugares] = useState('3');
  const [local, setLocal] = useState('Estádio MCFC');
  const [aceite, setAceite] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (!eventoId) return;
    const res = await campoBoleiasList(eventoId);
    setLista(res.dados);
  }, [eventoId]);

  useEffect(() => {
    void (async () => {
      try {
        await confirmContexto({
          temporada_id: TEMPORADA_SEED_ID,
          escalao_id: ESCALAO_SEED_ID,
        });
        await carregar();
      } catch (e) {
        setErro(
          e instanceof ApiClientError ? e.message : 'Erro ao carregar boleias.',
        );
      }
    })();
  }, [confirmContexto, carregar]);

  async function oferecer(e: React.FormEvent) {
    e.preventDefault();
    if (!eventoId) return;
    setErro(null);
    setOk(null);
    try {
      await campoBoleiaCreate({
        evento_id: eventoId,
        lugares: Number(lugares) || 1,
        local_encontro: local || undefined,
        aceitar_disclaimer: aceite,
      });
      setOk('Boleia registada.');
      await carregar();
    } catch (err) {
      setErro(err instanceof ApiClientError ? err.message : 'Erro ao criar boleia.');
    }
  }

  return (
    <div className="max-w-xl" data-testid="boleias-pagina">
      <PageHeader
        eyebrow="UI-OPC-06 · UC-OPC-06"
        title="Boleias (jogo fora)"
        description="Oferta de lugares com disclaimer legal (NFR-LEG-01)."
      />
      <Button asChild variant="outline" size="sm" className="mb-4">
        <Link to={`/campo/eventos/${eventoId}`}>Voltar ao evento</Link>
      </Button>
      <ul className="space-y-2 mb-6 text-sm">
        {lista.map((b) => (
          <li key={b.id} className="rounded border border-line-soft p-3">
            <strong>{b.ofertante.nome}</strong> — {b.lugares} lugares
            {b.local_encontro ? ` · ${b.local_encontro}` : ''}
          </li>
        ))}
        {lista.length === 0 && (
          <li className="text-ink-muted">Ainda sem ofertas de boleia.</li>
        )}
      </ul>
      <form onSubmit={oferecer} className="space-y-3">
        <div>
          <Label htmlFor="lugares">Lugares</Label>
          <Input
            id="lugares"
            type="number"
            min={1}
            value={lugares}
            onChange={(ev) => setLugares(ev.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="local">Local de encontro</Label>
          <Input id="local" value={local} onChange={(ev) => setLocal(ev.target.value)} />
        </div>
        <label className="flex gap-2 text-sm items-start">
          <input
            type="checkbox"
            checked={aceite}
            onChange={(ev) => setAceite(ev.target.checked)}
          />
          Aceito o aviso legal: a plataforma não assume responsabilidade pelo transporte.
        </label>
        <Button type="submit" disabled={!aceite}>
          Oferecer boleia
        </Button>
        {erro && (
          <p className="text-sm text-state-danger" role="alert">
            {erro}
          </p>
        )}
        {ok && <p className="text-sm text-state-ok">{ok}</p>}
      </form>
    </div>
  );
}
