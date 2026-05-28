import { useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { finExportarToc } from '@/features/financeiro/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-FIN-07 */
export default function ExportarToc() {
  const [resultado, setResultado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function exportar() {
    setErro(null);
    setResultado(null);
    try {
      const res = await finExportarToc({});
      setResultado(
        `Exportação ${res.dados.estado}: ${res.dados.linhas} linhas — ${res.dados.ficheiro_tabular_url}`,
      );
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro na exportação.');
    }
  }

  return (
    <div className="max-w-lg">
      <PageHeader
        eyebrow="UI-FIN-07"
        title="Exportar TOC"
        description="CSV UTF-8 com separador ; (contrato D16-0)."
      />
      <Button type="button" onClick={() => void exportar()} data-testid="fin-exportar-toc">
        Gerar exportação
      </Button>
      {erro && <p className="text-sm text-state-error mt-4" role="alert">{erro}</p>}
      {resultado && (
        <p className="text-sm mt-4" data-testid="fin-export-result">
          {resultado}
        </p>
      )}
    </div>
  );
}
