import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Image as ImageIcon, X } from 'lucide-react';
import { PageHeader } from '@/components/shell/PageHeader';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  pagContextosList,
  pagamentosList,
  pagamentosRejeitar,
  pagamentosValidar,
} from '@/features/pagamentos/api';
import { ApiClientError } from '@/lib/api-client';
import { readContexto } from '@/lib/auth-storage';
import {
  CONTEXTO_QUOTAS_SEED_ID,
  TEMPORADA_SEED_ID,
} from '@/lib/mcfc-contexto';
import { Button } from '@/components/ui/button';
import type { PagamentoResumo } from '@/types/api';

const ESTADO_LABEL: Record<string, string> = {
  aguarda_validacao: 'Aguarda validação',
  validado: 'Validado',
  rejeitado: 'Rejeitado',
};

function eur(valor: string) {
  const n = Number.parseFloat(valor);
  return Number.isFinite(n)
    ? new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(n)
    : valor;
}

/** UI-PAG-04 — Fila de validação (tesoureiro / PD). UC-PAG-02 */
export default function ValidarPagamentos() {
  const { sessao, confirmContexto } = useAuth();
  const [aIniciar, setAIniciar] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [lista, setLista] = useState<PagamentoResumo[]>([]);
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [aProcessar, setAProcessar] = useState(false);

  const pendentes = useMemo(
    () => lista.filter((p) => p.estado === 'aguarda_validacao'),
    [lista],
  );

  const selecionado = useMemo(
    () => lista.find((p) => p.id === selecionadoId) ?? pendentes[0] ?? lista[0],
    [lista, selecionadoId, pendentes],
  );

  const garantirContextoPag = useCallback(async () => {
    const actual = readContexto();
    if (actual?.contexto_pagamento_id) {
      return;
    }
    const ctxRes = await pagContextosList();
    const primeiro =
      ctxRes.dados.find((c) => c.id === CONTEXTO_QUOTAS_SEED_ID) ?? ctxRes.dados[0];
    if (!primeiro) {
      throw new Error('Sem contextos de pagamento activos.');
    }
    await confirmContexto({
      temporada_id: TEMPORADA_SEED_ID,
      contexto_pagamento_id: primeiro.id,
    });
  }, [confirmContexto]);

  const carregarLista = useCallback(async () => {
    setErro(null);
    const res = await pagamentosList({ estado: 'aguarda_validacao' });
    const items = res.dados;
    setLista(items);
    if (items.length > 0 && !selecionadoId) {
      setSelecionadoId(items[0].id);
    }
  }, [selecionadoId]);

  useEffect(() => {
    void (async () => {
      try {
        await garantirContextoPag();
        await carregarLista();
      } catch (e) {
        setErro(
          e instanceof ApiClientError
            ? e.message
            : e instanceof Error
              ? e.message
              : 'Não foi possível carregar pagamentos.',
        );
      } finally {
        setAIniciar(false);
      }
    })();
  }, [garantirContextoPag, carregarLista]);

  async function handleValidar() {
    if (!selecionado) {
      return;
    }
    setAProcessar(true);
    setErro(null);
    try {
      const res = await pagamentosValidar(selecionado.id);
      setLista((prev) => prev.map((p) => (p.id === res.dados.id ? res.dados : p)));
      await carregarLista();
    } catch (e) {
      setErro(
        e instanceof ApiClientError
          ? e.message
          : 'Não foi possível validar o pagamento.',
      );
    } finally {
      setAProcessar(false);
    }
  }

  async function handleRejeitar() {
    if (!selecionado) {
      return;
    }
    const motivo = window.prompt('Motivo da rejeição (obrigatório):');
    if (!motivo?.trim()) {
      return;
    }
    setAProcessar(true);
    setErro(null);
    try {
      const res = await pagamentosRejeitar(selecionado.id, motivo.trim());
      setLista((prev) => prev.map((p) => (p.id === res.dados.id ? res.dados : p)));
      await carregarLista();
    } catch (e) {
      setErro(
        e instanceof ApiClientError
          ? e.message
          : 'Não foi possível rejeitar o pagamento.',
      );
    } finally {
      setAProcessar(false);
    }
  }

  const podeValidar = sessao?.capabilities.includes('pag.pagamento.validar');

  return (
    <div className="max-w-6xl">
      <PageHeader
        eyebrow="UI-PAG-04"
        title="Validar pagamentos pendentes"
        description={`${pendentes.length} pagamento(s) a aguardar validação`}
      />
      <div>
        {aIniciar && (
          <p className="text-ink-muted" role="status">
            A carregar fila de pagamentos…
          </p>
        )}

        {erro && (
          <p className="text-sm text-state-error mb-4" role="alert">
            {erro}
          </p>
        )}

        {!aIniciar && pendentes.length === 0 && (
          <p className="text-ink-muted" data-testid="pagamentos-sem-pendentes">
            Não há pagamentos pendentes de validação.
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6">
          <section className="space-y-3" aria-label="Lista de pagamentos pendentes">
            <div className="rounded-lg border border-line-soft bg-surface-paper divide-y divide-line-soft">
              {pendentes.map((p) => {
                const activo = p.id === selecionado?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`pagamento-item-${p.id}`}
                    className={[
                      'w-full text-left p-4 hover:bg-mcfc-blue-tint/30 transition-colors',
                      activo ? 'bg-mcfc-blue-tint/60 border-l-4 border-mcfc-blue' : '',
                    ].join(' ')}
                    onClick={() => setSelecionadoId(p.id)}
                  >
                    <div className="flex justify-between gap-3">
                      <div>
                        <span className="font-semibold text-ink-strong">{p.pagador.nome}</span>
                        <div className="text-sm text-ink-muted">
                          {p.canal} · {p.periodo_referencia ?? '—'}
                        </div>
                      </div>
                      <span className="font-mono font-bold text-mcfc-blue-deep tabular-nums">
                        {eur(p.valor)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {selecionado && (
            <aside className="rounded-lg border border-line-soft bg-surface-paper p-5 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-semibold">{selecionado.pagador.nome}</h2>
                  <p className="text-sm text-ink-muted">{ESTADO_LABEL[selecionado.estado]}</p>
                </div>
                <span
                  className="text-xs font-medium px-2 py-1 rounded bg-state-warn-soft text-state-warn"
                  data-testid="pagamento-estado"
                >
                  {ESTADO_LABEL[selecionado.estado] ?? selecionado.estado}
                </span>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-stamp">Valor</dt>
                  <dd className="font-mono font-bold">{eur(selecionado.valor)}</dd>
                </div>
                <div>
                  <dt className="text-stamp">Canal</dt>
                  <dd>{selecionado.canal}</dd>
                </div>
              </dl>

              <div className="rounded-md border border-line-soft p-3 bg-muted/40">
                <div className="flex items-center gap-2 text-stamp mb-2">
                  <ImageIcon className="size-3" /> Comprovativo
                </div>
                <p className="text-xs font-mono text-ink-muted break-all">
                  {selecionado.comprovativo_url ?? 'Sem anexo'}
                </p>
              </div>

              {podeValidar && selecionado.estado === 'aguarda_validacao' && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-line-soft">
                  <Button
                    variant="outline"
                    className="text-state-error border-state-error"
                    name="rejeitar-pagamento"
                    disabled={aProcessar}
                    onClick={() => void handleRejeitar()}
                  >
                    <X className="size-4" /> Rejeitar
                  </Button>
                  <Button
                    name="validar-pagamento"
                    disabled={aProcessar}
                    onClick={() => void handleValidar()}
                  >
                    <Check className="size-4" /> Validar
                  </Button>
                </div>
              )}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
