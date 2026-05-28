import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { finRelatorioAg, type RelatorioAg } from '@/features/financeiro/api';
import { ApiClientError } from '@/lib/api-client';

/** UC-FIN-06 — relatório Assembleia Geral (ecrã dedicado; UI-FIN-06 reservado à conciliação). */
export default function RelatorioAgPage() {
  const [relatorio, setRelatorio] = useState<RelatorioAg | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    setErro(null);
    try {
      const res = await finRelatorioAg();
      setRelatorio(res.dados);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao gerar relatório.');
    }
  }

  useEffect(() => {
    void carregar();
  }, []);

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="UC-FIN-06 · Relatório AG"
        title="Relatório para Assembleia Geral"
        description="Consolidação académica de receitas, despesas e actividade desportiva."
        actions={
          <Button type="button" onClick={() => void carregar()} data-testid="fin-relatorio-ag-gerar">
            Actualizar
          </Button>
        }
      />
      {erro && (
        <p className="text-sm text-state-error mb-4" role="alert">
          {erro}
        </p>
      )}
      {relatorio && (
        <div className="space-y-4 text-sm" data-testid="fin-relatorio-ag">
          <p className="text-ink-muted">
            Período: {relatorio.periodo.desde} — {relatorio.periodo.ate}
          </p>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-line-soft p-3">
              <span className="text-xs text-ink-muted">Receitas</span>
              <p className="font-mono font-semibold">
                {relatorio.resumo_financeiro.receitas_total} €
              </p>
            </div>
            <div className="rounded-lg border border-line-soft p-3">
              <span className="text-xs text-ink-muted">Despesas</span>
              <p className="font-mono font-semibold">
                {relatorio.resumo_financeiro.despesas_total} €
              </p>
            </div>
            <div className="rounded-lg border border-line-soft p-3">
              <span className="text-xs text-ink-muted">Saldo</span>
              <p className="font-mono font-semibold">
                {relatorio.resumo_financeiro.saldo} €
              </p>
            </div>
          </div>
          <p>
            Eventos de campo: {relatorio.actividade_desportiva.eventos_campo} · Inscrições FPF
            regularizadas: {relatorio.actividade_desportiva.inscricoes_fpf_regularizadas}
          </p>
          <p className="text-xs text-ink-muted">{relatorio.declaracao_academica}</p>
        </div>
      )}
    </div>
  );
}
