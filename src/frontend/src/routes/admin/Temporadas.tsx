import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { temporadasList } from '@/features/organizacao/api';
import { ApiClientError } from '@/lib/api-client';

export default function Temporadas() {
  const [lista, setLista] = useState<Awaited<ReturnType<typeof temporadasList>>['dados']>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const res = await temporadasList();
      setLista(res.dados);
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao listar temporadas.');
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Temporadas"
        description="Gestão de épocas desportivas (UC-AUD-01)."
        actions={
          <Button asChild>
            <Link to="/admin/temporadas/abrir">Abrir temporada</Link>
          </Button>
        }
      />
      {erro && <p className="text-sm text-state-error mb-4" role="alert">{erro}</p>}
      <ul className="rounded-lg border border-line-soft divide-y divide-line-soft">
        {lista.map((t) => (
          <li key={t.id} className="p-4 flex justify-between" data-testid={`temporada-${t.id}`}>
            <span className="font-semibold">{t.nome}</span>
            <span className="text-sm text-ink-muted">
              {t.activa ? 'activa' : t.estado}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
