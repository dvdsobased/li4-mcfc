import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { TacticalCanvas, type PayloadTatico } from '@/components/tatica/TacticalCanvas';
import { trnEsquemaGet, type EsquemaTatico } from '@/features/tatica/api';

/** UI-TRN-05 */
export default function DetalheEsquema() {
  const { id } = useParams();
  const [esquema, setEsquema] = useState<EsquemaTatico | null>(null);

  useEffect(() => {
    if (!id) return;
    void trnEsquemaGet(id).then((r) => setEsquema(r.dados));
  }, [id]);

  if (!esquema) return null;

  return (
    <div>
      <PageHeader
        eyebrow="UI-TRN-05"
        title={esquema.titulo}
        description={esquema.tipo_situacao.nome}
        actions={
          <Link
            to={`/tatica/esquemas/${id}/editar`}
            className="rounded-md border border-line-soft px-3 py-1.5 text-sm"
          >
            Editar
          </Link>
        }
      />
      <TacticalCanvas value={esquema.payload as PayloadTatico} readOnly />
    </div>
  );
}
