import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  campoConvocatoriaGet,
  campoConvocatoriaPut,
} from '@/features/campo/api';
import { ApiClientError } from '@/lib/api-client';
import { readContexto } from '@/lib/auth-storage';
import { ESCALAO_SEED_ID, TEMPORADA_SEED_ID } from '@/lib/mcfc-contexto';
import { Button } from '@/components/ui/button';
import type { ConvocatoriaResposta } from '@/types/api';

/** UI-OPC-03 — Convocatória */
export default function Convocatoria() {
  const { id: eventoId } = useParams<{ id: string }>();
  const { confirmContexto } = useAuth();
  const [conv, setConv] = useState<ConvocatoriaResposta | null>(null);
  const [seleccionados, setSeleccionados] = useState<Set<string>>(new Set());
  const [aGuardar, setAGuardar] = useState(false);
  const [publicado, setPublicado] = useState(false);

  const carregar = useCallback(async () => {
    if (!eventoId) return;
    const res = await campoConvocatoriaGet(eventoId);
    setConv(res.dados);
    setSeleccionados(
      new Set(res.dados.itens.filter((i) => i.convocado).map((i) => i.atleta_id)),
    );
    setPublicado(res.dados.estado === 'publicada');
  }, [eventoId]);

  useEffect(() => {
    void (async () => {
      const actual = readContexto();
      if (!actual?.escalao_id) {
        await confirmContexto({
          temporada_id: TEMPORADA_SEED_ID,
          escalao_id: ESCALAO_SEED_ID,
        });
      }
      await carregar();
    })();
  }, [confirmContexto, carregar]);

  async function publicar() {
    if (!eventoId) return;
    setAGuardar(true);
    try {
      await campoConvocatoriaPut(eventoId, {
        estado: 'publicada',
        atleta_ids: [...seleccionados],
      });
      setPublicado(true);
      await carregar();
    } catch (e) {
      alert(e instanceof ApiClientError ? e.message : 'Erro ao publicar');
    } finally {
      setAGuardar(false);
    }
  }

  if (!conv) {
    return <p className="text-ink-muted">A carregar convocatória…</p>;
  }

  return (
    <div className="max-w-4xl" data-testid="convocatoria-pagina">
      <PageHeader
        eyebrow="UI-OPC-03"
        title="Convocatória"
        description={`${conv.resumo.convocados} convocados · ${conv.resumo.confirmados} confirmados`}
        actions={
          <Button
            variant="primary"
            size="sm"
            data-testid="publicar-convocatoria"
            disabled={aGuardar || publicado}
            onClick={() => void publicar()}
          >
            {publicado ? 'Publicada' : aGuardar ? 'A publicar…' : 'Publicar convocatória'}
          </Button>
        }
      />
      <ul className="mt-4 space-y-2">
        {conv.itens.map((item) => (
          <li
            key={item.atleta_id}
            className="flex items-center gap-3 border border-line-soft rounded-md p-3"
          >
            <input
              type="checkbox"
              checked={seleccionados.has(item.atleta_id)}
              onChange={(e) => {
                const next = new Set(seleccionados);
                if (e.target.checked) next.add(item.atleta_id);
                else next.delete(item.atleta_id);
                setSeleccionados(next);
              }}
            />
            <span className="font-medium">
              {item.numero_camisola}. {item.nome}
            </span>
            <span className="text-xs text-ink-muted ml-auto">{item.confirmacao}</span>
          </li>
        ))}
      </ul>
      <Button asChild variant="outline" size="sm" className="mt-4">
        <Link to={`/campo/eventos/${eventoId}`}>Voltar ao evento</Link>
      </Button>
    </div>
  );
}
