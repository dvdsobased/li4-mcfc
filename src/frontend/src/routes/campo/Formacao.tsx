import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { useAuth } from '@/features/auth/AuthProvider';
import { campoRelatorioEscalaoGet } from '@/features/campo/api';
import { ESCALAO_SEED_ID, TEMPORADA_SEED_ID } from '@/lib/mcfc-contexto';
import type { RelatorioFormacaoResposta } from '@/types/api';

/** UI-OPC-04 — Monitorizar formação */
export default function Formacao() {
  const { confirmContexto } = useAuth();
  const [relatorio, setRelatorio] = useState<RelatorioFormacaoResposta | null>(
    null,
  );

  const carregar = useCallback(async () => {
    const res = await campoRelatorioEscalaoGet(ESCALAO_SEED_ID);
    setRelatorio(res.dados);
  }, []);

  useEffect(() => {
    void (async () => {
      await confirmContexto({
        temporada_id: TEMPORADA_SEED_ID,
        global: true,
      });
      await carregar();
    })();
  }, [confirmContexto, carregar]);

  return (
    <div className="max-w-4xl" data-testid="formacao-pagina">
      <PageHeader
        eyebrow="UI-OPC-04"
        title="Formação — visão por escalão"
        description={relatorio?.escalao_nome ?? 'A carregar…'}
      />
      {relatorio && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-soft text-left">
                <th className="py-2">Atleta</th>
                <th>Presenças</th>
                <th>Taxa</th>
                <th>Elegibilidade</th>
              </tr>
            </thead>
            <tbody>
              {relatorio.atletas.map((a) => (
                <tr key={a.atleta_id} className="border-b border-line-soft">
                  <td className="py-2">{a.nome}</td>
                  <td>
                    {a.presencas_presentes}/{a.presencas_registadas}
                  </td>
                  <td>{a.taxa_presenca_pct ?? '—'}%</td>
                  <td>{a.estado_elegibilidade}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-ink-muted mt-3">
            Convocatórias pendentes: {relatorio.totais.convocatorias_pendentes}
          </p>
        </div>
      )}
    </div>
  );
}
