import { FormEvent, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { barSessaoFechar } from '@/features/bar/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-BAR-03 — Fecho de sessão. UC-BAR-02 */
export default function BarFecharSessao() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [numerario, setNumerario] = useState('100.00');
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!id) {
      return;
    }
    setErro(null);
    try {
      await barSessaoFechar(id, { numerario_caixa: numerario });
      setSucesso(true);
      setTimeout(() => navigate('/bar/sessoes'), 1500);
    } catch (err) {
      setErro(err instanceof ApiClientError ? err.message : 'Erro ao fechar sessão.');
    }
  }

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <PageHeader
        eyebrow="UI-BAR-03"
        title="Fechar sessão"
        description="Confirme o numerário em caixa (sem fundo de maneio)."
      />

      {sucesso ? (
        <p className="text-sm text-mcfc-green" data-testid="bar-fecho-sucesso">
          UI-BAR-05 — Sessão fechada. A fila de conciliação financeira foi actualizada.
        </p>
      ) : (
        <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
          <label className="block text-sm">
            Numerário em caixa (€)
            <input
              className="mt-1 w-full rounded-md border border-line-soft px-3 py-2 font-mono text-xl text-center"
              value={numerario}
              onChange={(ev) => setNumerario(ev.target.value)}
              data-testid="bar-numerario-caixa"
            />
          </label>
          {erro && (
            <p className="text-sm text-state-error" role="alert">
              {erro}
            </p>
          )}
          <Button type="submit" className="w-full" data-testid="bar-fechar-submit">
            Confirmar fecho
          </Button>
        </form>
      )}
    </div>
  );
}
