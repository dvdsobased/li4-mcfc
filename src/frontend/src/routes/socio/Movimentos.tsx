import { useEffect, useState } from 'react';
import { pagamentosList } from '@/features/pagamentos/api';
import type { PagamentoResumo } from '@/types/api';

const ESTADO_LABEL: Record<string, string> = {
  aguarda_validacao: 'A aguardar',
  validado: 'Validado',
  rejeitado: 'Rejeitado',
  entregue: 'Entregue',
  recebido_tesoureiro: 'Recebido',
};

function eur(valor: string) {
  const n = Number.parseFloat(valor);
  return Number.isFinite(n)
    ? new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(n)
    : valor;
}

/** UI-PAG-07 — Movimentos sócio. */
export default function SocioMovimentos() {
  const [lista, setLista] = useState<PagamentoResumo[]>([]);

  useEffect(() => {
    void pagamentosList().then((res) => setLista(res.dados));
  }, []);

  return (
    <div className="p-4 space-y-4">
      <span className="text-stamp text-mcfc-blue-bright">UI-PAG-07</span>
      <h1 className="text-xl font-display font-bold">Os meus movimentos</h1>
      <div className="space-y-2">
        {lista.map((p) => (
          <div
            key={p.id}
            className="rounded-lg border border-line-soft p-4"
            data-testid={`socio-mov-${p.id}`}
          >
            <div className="flex justify-between gap-2">
              <span className="font-medium">{p.periodo_referencia ?? 'Quota'}</span>
              <span className="text-xs px-2 py-0.5 rounded bg-muted">
                {ESTADO_LABEL[p.estado] ?? p.estado}
              </span>
            </div>
            <div className="flex justify-between mt-2 text-sm">
              <span className="text-ink-muted">{p.canal}</span>
              <span className="font-mono font-bold">{eur(p.valor)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
