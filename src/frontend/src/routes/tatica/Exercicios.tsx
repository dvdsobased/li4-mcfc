import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { trnExerciciosList, type Exercicio } from '@/features/tatica/api';

/** UI-TRN-03 */
export default function Exercicios() {
  const [lista, setLista] = useState<Exercicio[]>([]);

  useEffect(() => {
    void trnExerciciosList().then((r) => setLista(r.dados));
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="UI-TRN-03"
        title="Exercícios"
        description="Catálogo de drills (UC-TRN-01)."
        actions={
          <Link
            to="/tatica/exercicios/novo/editar"
            className="rounded-md bg-mcfc-blue px-3 py-1.5 text-sm text-white"
          >
            Novo exercício
          </Link>
        }
      />
      <ul className="space-y-2">
        {lista.map((ex) => (
          <li key={ex.id} className="rounded-md border border-line-soft p-3 flex justify-between">
            <div>
              <p className="font-medium">{ex.titulo}</p>
              <p className="text-xs text-ink-muted">
                {ex.categoria.nome}
                {ex.duracao_min ? ` · ${ex.duracao_min} min` : ''}
              </p>
            </div>
            <Link to={`/tatica/exercicios/${ex.id}/editar`} className="text-sm text-mcfc-blue">
              Editar
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
