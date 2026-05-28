import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { finLancamentoValidar } from '@/features/financeiro/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-FIN-04 */
export default function ValidarLancamento() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [erro, setErro] = useState<string | null>(null);

  async function validar() {
    if (!id) return;
    setErro(null);
    try {
      await finLancamentoValidar(id);
      void navigate('/financas/lancamentos');
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Não foi possível validar.');
    }
  }

  return (
    <div className="max-w-lg">
      <PageHeader eyebrow="UI-FIN-04" title="Validar lançamento" />
      <p className="text-sm text-ink-muted mb-4 font-mono">{id}</p>
      {erro && <p className="text-sm text-state-error mb-4" role="alert">{erro}</p>}
      <div className="flex gap-3">
        <Button type="button" onClick={() => void validar()} data-testid="fin-validar-lancamento">
          Confirmar validação
        </Button>
        <Link to="/financas/lancamentos" className="text-sm self-center">
          Cancelar
        </Link>
      </div>
    </div>
  );
}
