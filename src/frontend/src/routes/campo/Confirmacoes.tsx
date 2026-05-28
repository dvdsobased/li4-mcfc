import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  campoConfirmacoesPatch,
  campoConvocatoriaGet,
} from '@/features/campo/api';
import { ApiClientError } from '@/lib/api-client';
import { readContexto } from '@/lib/auth-storage';
import { ESCALAO_SEED_ID, TEMPORADA_SEED_ID } from '@/lib/mcfc-contexto';
import { Button } from '@/components/ui/button';

const ATLETA_DEMO = 'a0000001-0000-4000-8000-000000000001';

/** UI-OPC-05 — Confirmação EE */
export default function Confirmacoes() {
  const { id: eventoId } = useParams<{ id: string }>();
  const { confirmContexto } = useAuth();
  const [nomeAtleta, setNomeAtleta] = useState('Atleta');
  const [confirmado, setConfirmado] = useState(false);
  const [carregado, setCarregado] = useState(false);

  const carregar = useCallback(async () => {
    if (!eventoId) return;
    const res = await campoConvocatoriaGet(eventoId);
    const item = res.dados.itens.find((i) => i.atleta_id === ATLETA_DEMO);
    if (item) setNomeAtleta(item.nome);
    if (item?.confirmacao === 'disponivel') setConfirmado(true);
    setCarregado(true);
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

  async function confirmar(disponivel: boolean) {
    if (!eventoId) return;
    try {
      await campoConfirmacoesPatch(eventoId, {
        atleta_id: ATLETA_DEMO,
        confirmacao: disponivel ? 'disponivel' : 'indisponivel',
      });
      setConfirmado(disponivel);
    } catch (e) {
      alert(e instanceof ApiClientError ? e.message : 'Erro na confirmação');
    }
  }

  return (
    <div className="max-w-md mx-auto p-4" data-testid="confirmacoes-pagina">
      {!carregado ? (
        <p className="text-ink-muted">A carregar…</p>
      ) : (
        <>
      <PageHeader
        eyebrow="UI-OPC-05"
        title="Confirmação"
        description={`${nomeAtleta} foi convocado`}
      />
      <div className="grid grid-cols-2 gap-2 mt-6">
        <Button
          variant="primary"
          size="lg"
          data-testid="confirmar-disponivel"
          disabled={confirmado}
          onClick={() => void confirmar(true)}
        >
          Sim, vai
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => void confirmar(false)}
        >
          Não pode
        </Button>
      </div>
      {confirmado && (
        <p className="text-sm text-mcfc-green mt-4" data-testid="confirmacao-ok">
          Confirmação registada.
        </p>
      )}
        </>
      )}
    </div>
  );
}
