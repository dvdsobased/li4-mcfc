import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { orgVisaoGlobalGet } from '@/features/organizacao/api';
import { ApiClientError } from '@/lib/api-client';

function eur(valor: string) {
  const n = Number.parseFloat(valor);
  return Number.isFinite(n)
    ? new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(n)
    : valor;
}

/** UI-ORG-05 */
export default function VisaoGlobal() {
  const [dados, setDados] = useState<Awaited<ReturnType<typeof orgVisaoGlobalGet>>['dados'] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const res = await orgVisaoGlobalGet();
      setDados(res.dados);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar visão global.');
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return (
    <div className="max-w-5xl">
      <PageHeader
        eyebrow="UI-ORG-05"
        title={dados ? `Visão global · ${dados.temporada.nome}` : 'Visão global'}
        description="KPIs cross-área para a direcção (UC-ORG-02)."
      />
      {erro && <p className="text-sm text-state-error mb-4" role="alert">{erro}</p>}
      {dados && (
        <>
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Kpi rotulo="Atletas activos" valor={String(dados.kpis.atletas_activos)} />
            <Kpi rotulo="Receita validada" valor={eur(dados.kpis.receita_acumulada)} />
            <Kpi rotulo="Pag. pendentes" valor={String(dados.kpis.pagamentos_pendentes)} />
            <Kpi rotulo="Eventos (7d)" valor={String(dados.kpis.eventos_semana)} />
          </section>
          {dados.alertas.length > 0 && (
            <ul className="mb-6 space-y-2">
              {dados.alertas.map((a, i) => (
                <li key={i} className="rounded-md border border-line-soft p-3 text-sm">
                  <strong>{a.titulo}</strong>
                  <p className="text-ink-muted">{a.detalhe}</p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function Kpi({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-lg border border-line-soft p-4">
      <div className="text-stamp text-xs">{rotulo}</div>
      <div className="font-display text-2xl font-bold tabular-nums">{valor}</div>
    </div>
  );
}
