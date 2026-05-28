import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { TacticalCanvas, emptyPayload, type PayloadTatico } from '@/components/tatica/TacticalCanvas';
import { cfgCatalogosTaticaGet, type CatalogosTatica } from '@/features/configuracao/api';
import {
  trnExercicioCreate,
  trnExercicioGet,
  trnExercicioPatch,
} from '@/features/tatica/api';

/** UI-TRN-04 */
export default function EditorExercicio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNovo = id === 'novo';
  const [titulo, setTitulo] = useState('');
  const [duracao, setDuracao] = useState(15);
  const [categoriaId, setCategoriaId] = useState('');
  const [payload, setPayload] = useState<PayloadTatico>(emptyPayload());
  const [cat, setCat] = useState<CatalogosTatica | null>(null);

  const carregar = useCallback(async () => {
    const catalogos = await cfgCatalogosTaticaGet();
    setCat(catalogos.dados);
    if (!isNovo && id) {
      const res = await trnExercicioGet(id);
      setTitulo(res.dados.titulo);
      setDuracao(res.dados.duracao_min ?? 15);
      setCategoriaId(res.dados.categoria.id);
      setPayload(res.dados.payload as PayloadTatico);
    } else {
      setCategoriaId(catalogos.dados.categorias_exercicio[0]?.id ?? '');
    }
  }, [id, isNovo]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function guardar() {
    if (isNovo) {
      const res = await trnExercicioCreate({
        titulo,
        categoria_id: categoriaId,
        duracao_min: duracao,
        payload,
      });
      navigate(`/tatica/exercicios/${res.dados.id}/editar`);
    } else if (id) {
      await trnExercicioPatch(id, { titulo, duracao_min: duracao, payload });
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="UI-TRN-04"
        title={isNovo ? 'Novo exercício' : titulo}
        description="Geometria partilhada com esquemas."
        actions={
          <button
            type="button"
            className="rounded-md bg-mcfc-blue px-3 py-1.5 text-sm text-white"
            onClick={() => void guardar()}
          >
            Guardar
          </button>
        }
      />
      <div className="grid gap-3 max-w-md mb-4">
        <input
          className="rounded-md border border-line-soft px-3 py-2"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Título"
        />
        <input
          type="number"
          className="rounded-md border border-line-soft px-3 py-2"
          value={duracao}
          onChange={(e) => setDuracao(Number(e.target.value))}
        />
        <select
          className="rounded-md border border-line-soft px-3 py-2"
          value={categoriaId}
          onChange={(e) => setCategoriaId(e.target.value)}
        >
          {cat?.categorias_exercicio.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>
      </div>
      {cat && (
        <TacticalCanvas
          value={payload}
          onChange={setPayload}
          tiposPeca={cat.tipos_peca}
          tiposSeta={cat.tipos_seta}
        />
      )}
      <Link to="/tatica/exercicios" className="text-sm text-ink-muted mt-4 inline-block">
        Voltar à lista
      </Link>
    </div>
  );
}
