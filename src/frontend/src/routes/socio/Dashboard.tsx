import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { pagamentosList } from '@/features/pagamentos/api';
import type { PagamentoResumo } from '@/types/api';

function eur(valor: string) {
  const n = Number.parseFloat(valor);
  return Number.isFinite(n)
    ? new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(n)
    : valor;
}

/** UI-PAG-07 — Dashboard sócio. */
export default function SocioDashboard() {
  const [lista, setLista] = useState<PagamentoResumo[]>([]);

  useEffect(() => {
    void pagamentosList().then((res) => setLista(res.dados));
  }, []);

  const pendente = useMemo(
    () => lista.find((p) => p.estado === 'aguarda_validacao'),
    [lista],
  );

  return (
    <div className="p-4 space-y-4">
      <span className="text-stamp text-mcfc-blue-bright">UI-PAG-07</span>
      <h1 className="text-xl font-display font-bold text-mcfc-blue-deep">Quota Sócio</h1>
      <div className="rounded-lg bg-mcfc-blue text-white p-4">
        <div className="text-sm text-mcfc-blue-tint">Em dívida</div>
        <div className="text-3xl font-bold">{eur('0')}</div>
      </div>
      {pendente && (
        <div className="rounded-lg border border-line-soft p-4 text-sm">
          Movimento pendente: {eur(pendente.valor)} — {pendente.periodo_referencia}
        </div>
      )}
      <Link
        to="/socio/pagar"
        className="inline-flex w-full items-center justify-center rounded-md bg-mcfc-blue px-4 py-3 text-sm font-medium text-white hover:bg-mcfc-blue-deep"
      >
        Pagar nova quota
      </Link>
    </div>
  );
}
