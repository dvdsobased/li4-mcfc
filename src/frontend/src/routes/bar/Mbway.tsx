import { FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { barMbwayCreate } from '@/features/bar/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-BAR-04 — Declaração MBWay. UC-BAR-03 */
export default function BarMbway() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [telemovel, setTelemovel] = useState('+351912000000');
  const [valor, setValor] = useState('25.00');
  const [erro, setErro] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!id) {
      return;
    }
    setErro(null);
    try {
      await barMbwayCreate(id, { telemovel, valor });
      navigate(`/bar/sessoes/${id}/fechar`);
    } catch (err) {
      setErro(
        err instanceof ApiClientError ? err.message : 'Erro na declaração MBWay.',
      );
    }
  }

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <PageHeader
        eyebrow="UI-BAR-04"
        title="MBWay declarado"
        description="Declaração unilateral por telemóvel."
      />

      <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
        <label className="block text-sm">
          Telemóvel
          <input
            className="mt-1 w-full rounded-md border border-line-soft px-3 py-2 font-mono"
            value={telemovel}
            onChange={(ev) => setTelemovel(ev.target.value)}
            data-testid="bar-mbway-telemovel"
          />
        </label>
        <label className="block text-sm">
          Valor (€)
          <input
            className="mt-1 w-full rounded-md border border-line-soft px-3 py-2 font-mono"
            value={valor}
            onChange={(ev) => setValor(ev.target.value)}
            data-testid="bar-mbway-valor"
          />
        </label>
        {erro && (
          <p className="text-sm text-state-error" role="alert">
            {erro}
          </p>
        )}
        <Button type="submit" className="w-full" data-testid="bar-mbway-submit">
          Guardar declaração
        </Button>
        <Button type="button" variant="outline" className="w-full" asChild>
          <Link to={`/bar/sessoes/${id}`}>Voltar</Link>
        </Button>
      </form>
    </div>
  );
}
