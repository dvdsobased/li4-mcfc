import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { rgpdObterExportacao, type ExportacaoRgpdResumo } from '@/features/rgpd/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-RGP-02 */
export default function ExportacaoRgpd() {
  const { id } = useParams<{ id: string }>();
  const [dados, setDados] = useState<ExportacaoRgpdResumo | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let activo = true;
    const poll = async () => {
      try {
        const res = await rgpdObterExportacao(id);
        if (!activo) return;
        setDados(res.dados);
        if (res.dados.estado === 'pendente' || res.dados.estado === 'em_processamento') {
          setTimeout(() => void poll(), 500);
        }
      } catch (e) {
        if (activo) {
          setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar exportação.');
        }
      }
    };
    void poll();
    return () => {
      activo = false;
    };
  }, [id]);

  return (
    <div className="max-w-lg">
      <PageHeader
        eyebrow="UI-RGP-02"
        title="Exportação RGPD"
        description={id ? `Pedido ${id}` : ''}
      />
      {erro && <p className="text-state-error text-sm">{erro}</p>}
      {dados && (
        <dl className="text-sm space-y-2 mt-4" data-testid="rgp-exportacao-estado">
          <div>
            <dt className="font-medium">Estado</dt>
            <dd>{dados.estado}</dd>
          </div>
          <div>
            <dt className="font-medium">Titular</dt>
            <dd>{dados.pessoa_nome}</dd>
          </div>
          {dados.ficheiro_zip_url && (
            <div>
              <dt className="font-medium">Ficheiro</dt>
              <dd>
                <a href={dados.ficheiro_zip_url} className="text-mcfc-blue-bright underline">
                  Descarregar ZIP
                </a>
              </dd>
            </div>
          )}
          {dados.erro_mensagem && (
            <div>
              <dt className="font-medium">Erro</dt>
              <dd className="text-state-error">{dados.erro_mensagem}</dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
