import { useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { fedExportarPortal } from '@/features/federativo/api';
import { ApiClientError } from '@/lib/api-client';

const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const ESCALAO_ID = '22222222-2222-4222-8222-222222222222';

/** UI-FED-02 */
export default function ExportPortalAfPorto() {
  const [resultado, setResultado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function exportar() {
    setErro(null);
    setResultado(null);
    try {
      const res = await fedExportarPortal(TEMPORADA_ID, ESCALAO_ID);
      if (res.dados.estado === 'erro') {
        setErro(JSON.stringify(res.dados.erros_validacao, null, 2));
      } else {
        setResultado(`Estado ${res.dados.estado}: ${res.dados.ficheiro_csv_url}`);
      }
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Falha na exportação.');
    }
  }

  return (
    <div className="max-w-lg">
      <PageHeader
        eyebrow="UI-FED-02"
        title="Exportação Portal AF Porto"
        description="CSV UTF-8 com separador ; — colunas seed [assunção S14]."
      />
      <Button type="button" onClick={() => void exportar()} data-testid="fed-exportar-portal">
        Gerar CSV
      </Button>
      {erro && (
        <pre className="text-xs mt-4 text-state-error whitespace-pre-wrap" role="alert">
          {erro}
        </pre>
      )}
      {resultado && (
        <p className="text-sm mt-4" data-testid="fed-export-result">
          {resultado}
        </p>
      )}
    </div>
  );
}
