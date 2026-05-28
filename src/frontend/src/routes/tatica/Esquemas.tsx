import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { trnEsquemasList, type EsquemaTatico } from '@/features/tatica/api';

/** UI-TRN-01 */
export default function Esquemas() {
  const [lista, setLista] = useState<EsquemaTatico[]>([]);

  useEffect(() => {
    void trnEsquemasList().then((r) => setLista(r.dados));
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="UI-TRN-01"
        title="Esquemas táticos"
        description="Biblioteca de diagramas (UC-OPC-07)."
        actions={
          <Link
            to="/tatica/esquemas/novo/editar"
            className="rounded-md bg-mcfc-blue px-3 py-1.5 text-sm text-white"
          >
            Novo esquema
          </Link>
        }
      />
      <ul className="space-y-2">
        {lista.map((e) => (
          <li key={e.id} className="rounded-md border border-line-soft p-3 flex justify-between">
            <div>
              <p className="font-medium">{e.titulo}</p>
              <p className="text-xs text-ink-muted">{e.tipo_situacao.nome}</p>
            </div>
            <Link to={`/tatica/esquemas/${e.id}/editar`} className="text-sm text-mcfc-blue">
              Editar
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
