import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { useAuth } from '@/features/auth/AuthProvider';
import { campoEventoGet } from '@/features/campo/api';
import { fedGerarFichaJogo } from '@/features/federativo/api';
import { ApiClientError } from '@/lib/api-client';
import { readContexto } from '@/lib/auth-storage';
import { ESCALAO_SEED_ID, TEMPORADA_SEED_ID } from '@/lib/mcfc-contexto';
import { dataPT, horaPT } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { EventoCampoResumo } from '@/types/api';

/** UI-OPC-02 — Detalhe do evento */
export default function DetalheEvento() {
  const { id } = useParams<{ id: string }>();
  const { confirmContexto, sessao } = useAuth();
  const [evento, setEvento] = useState<EventoCampoResumo | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfErro, setPdfErro] = useState<string | null>(null);

  const podeFichaJogo = sessao?.capabilities.includes('federativo.exportacao.gerar');

  const carregar = useCallback(async () => {
    if (!id) return;
    const res = await campoEventoGet(id);
    setEvento(res.dados);
  }, [id]);

  useEffect(() => {
    void (async () => {
      try {
        const actual = readContexto();
        if (!actual?.escalao_id) {
          await confirmContexto({
            temporada_id: TEMPORADA_SEED_ID,
            escalao_id: ESCALAO_SEED_ID,
          });
        }
        await carregar();
      } catch (e) {
        setErro(
          e instanceof ApiClientError
            ? e.message
            : 'Não foi possível carregar o evento.',
        );
      }
    })();
  }, [confirmContexto, carregar]);

  async function gerarFichaJogo() {
    if (!id) return;
    setPdfErro(null);
    setPdfUrl(null);
    try {
      const res = await fedGerarFichaJogo(id);
      const rel = res.dados.pdf_url;
      setPdfUrl(rel.startsWith('http') ? rel : rel);
    } catch (e) {
      setPdfErro(
        e instanceof ApiClientError ? e.message : 'Não foi possível gerar a ficha.',
      );
    }
  }

  if (!evento) {
    return (
      <div className="max-w-3xl">
        <p className="text-ink-muted" role="status">
          {erro ?? 'A carregar…'}
        </p>
      </div>
    );
  }

  const isJogo = evento.discriminador === 'jogo';

  return (
    <div className="max-w-3xl" data-testid="detalhe-evento">
      <PageHeader
        eyebrow="UI-OPC-02"
        title={evento.titulo ?? evento.tipo_nome ?? 'Evento'}
        description={`${dataPT(evento.data_hora)} · ${horaPT(evento.data_hora)} · ${evento.local ?? '—'}`}
      />
      <div className="flex flex-wrap gap-2 mt-4">
        <Button asChild variant="outline" size="sm">
          <Link to="/campo/eventos">Voltar</Link>
        </Button>
        <Button asChild size="sm">
          <Link to={`/campo/eventos/${id}/presencas`}>Presenças</Link>
        </Button>
        {isJogo && (
          <>
            <Button asChild variant="primary" size="sm">
              <Link to={`/campo/eventos/${id}/convocatoria`}>Convocatória</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to={`/campo/eventos/${id}/confirmacoes`}>Confirmações</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to={`/campo/eventos/${id}/boleias`}>Boleias</Link>
            </Button>
            {podeFichaJogo && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-testid="evento-ficha-jogo"
                onClick={() => void gerarFichaJogo()}
              >
                Ficha de jogo (PDF)
              </Button>
            )}
          </>
        )}
      </div>
      {pdfErro && (
        <p className="text-sm text-state-error mt-3" role="alert">
          {pdfErro}
        </p>
      )}
      {pdfUrl && (
        <p className="text-sm mt-3">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="text-brand underline"
            data-testid="evento-ficha-jogo-link"
          >
            Abrir PDF gerado (UC-EXT-03)
          </a>
        </p>
      )}
    </div>
  );
}
