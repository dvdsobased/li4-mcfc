import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import {
  pagEntregasCreate,
  pagEntregasFechar,
  pagEntregasList,
  pagamentosList,
} from '@/features/pagamentos/api';
import { ApiClientError } from '@/lib/api-client';
import type { EntregaResumo, PagamentoResumo } from '@/types/api';

/** UI-PAG-06 — Entregas PD. UC-PAG-03 */
export default function EntregasPd() {
  const [entregas, setEntregas] = useState<EntregaResumo[]>([]);
  const [validados, setValidados] = useState<PagamentoResumo[]>([]);
  const [seleccionados, setSeleccionados] = useState<Set<string>>(new Set());
  const [erro, setErro] = useState<string | null>(null);
  const [aProcessar, setAProcessar] = useState(false);

  const carregar = useCallback(async () => {
    const [entRes, pagRes] = await Promise.all([
      pagEntregasList(),
      pagamentosList({ estado: 'validado' }),
    ]);
    setEntregas(entRes.dados);
    setValidados(pagRes.dados);
  }, []);

  useEffect(() => {
    void carregar().catch((e) =>
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar.'),
    );
  }, [carregar]);

  function toggle(id: string) {
    setSeleccionados((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  async function declararEntrega() {
    if (seleccionados.size === 0) {
      return;
    }
    setAProcessar(true);
    setErro(null);
    try {
      await pagEntregasCreate([...seleccionados]);
      setSeleccionados(new Set());
      await carregar();
    } catch (e) {
      setErro(
        e instanceof ApiClientError ? e.message : 'Não foi possível declarar entrega.',
      );
    } finally {
      setAProcessar(false);
    }
  }

  async function fechar(entregaId: string) {
    setAProcessar(true);
    setErro(null);
    try {
      await pagEntregasFechar(entregaId);
      await carregar();
    } catch (e) {
      setErro(
        e instanceof ApiClientError ? e.message : 'Não foi possível fechar entrega.',
      );
    } finally {
      setAProcessar(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        eyebrow="UI-PAG-06"
        title="Entregas de numerário"
        description="UC-PAG-03 — declarar e fechar entregas PD"
      />
      {erro && (
        <p className="text-sm text-state-error" role="alert">
          {erro}
        </p>
      )}

      <section>
        <h2 className="text-sm font-semibold mb-2">Pagamentos validados (seleccionar)</h2>
        <div className="rounded-lg border border-line-soft divide-y">
          {validados.map((p) => (
            <label
              key={p.id}
              className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/30"
            >
              <input
                type="checkbox"
                checked={seleccionados.has(p.id)}
                onChange={() => toggle(p.id)}
                data-testid={`entrega-check-${p.id}`}
              />
              <span className="flex-1">{p.pagador.nome}</span>
              <span className="font-mono text-sm">{p.valor} €</span>
            </label>
          ))}
          {validados.length === 0 && (
            <p className="p-3 text-sm text-ink-muted">Sem pagamentos validados disponíveis.</p>
          )}
        </div>
        <Button
          className="mt-3"
          disabled={aProcessar || seleccionados.size === 0}
          onClick={() => void declararEntrega()}
          data-testid="entrega-declarar"
        >
          Declarar entrega
        </Button>
      </section>

      <section>
        <h2 className="text-sm font-semibold mb-2">Entregas</h2>
        <div className="space-y-2">
          {entregas.map((e) => (
            <div
              key={e.id}
              className="rounded-lg border border-line-soft p-4 flex justify-between items-center gap-3"
              data-testid={`entrega-item-${e.id}`}
            >
              <div>
                <div className="font-mono text-sm font-semibold">{e.identificador}</div>
                <div className="text-xs text-ink-muted">
                  {e.estado} · {e.total} € · {e.pagamento_ids.length} pagamento(s)
                </div>
              </div>
              {e.estado === 'aberta' && (
                <Button
                  size="sm"
                  disabled={aProcessar}
                  onClick={() => void fechar(e.id)}
                  data-testid={`entrega-fechar-${e.id}`}
                >
                  Fechar
                </Button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
