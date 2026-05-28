import { useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { finLembreteEnviar } from '@/features/financeiro/api';
import { ApiClientError } from '@/lib/api-client';
import { CONTA_SOCIO_SEED_ID } from '@/lib/mcfc-contexto';

/** UI-FIN-08 */
export default function Lembretes() {
  const [preview, setPreview] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function enviar(apenasPreview: boolean) {
    setErro(null);
    setPreview(null);
    try {
      const res = await finLembreteEnviar({
        conta_corrente_id: CONTA_SOCIO_SEED_ID,
        preview_apenas: apenasPreview,
      });
      setPreview(res.dados.mensagem);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro no lembrete.');
    }
  }

  return (
    <div className="max-w-lg">
      <PageHeader eyebrow="UI-FIN-08" title="Lembretes a devedores" />
      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={() => void enviar(true)}>
          Pré-visualizar
        </Button>
        <Button type="button" onClick={() => void enviar(false)} data-testid="fin-lembrete-enviar">
          Registar envio
        </Button>
      </div>
      {erro && <p className="text-sm text-state-error mt-4" role="alert">{erro}</p>}
      {preview && (
        <pre className="mt-4 p-3 rounded border border-line-soft text-sm whitespace-pre-wrap">
          {preview}
        </pre>
      )}
    </div>
  );
}
