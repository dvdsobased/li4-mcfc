import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { TacticalCanvas, emptyPayload, type PayloadTatico } from '@/components/tatica/TacticalCanvas';
import { cfgCatalogosTaticaGet, type CatalogosTatica } from '@/features/configuracao/api';
import {
  trnEsquemaCreate,
  trnEsquemaGet,
  trnEsquemaPatch,
} from '@/features/tatica/api';

/** UI-TRN-02 */
export default function EditorEsquema() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNovo = id === 'novo';
  const [titulo, setTitulo] = useState('');
  const [tipoSituacaoId, setTipoSituacaoId] = useState('');
  const [payload, setPayload] = useState<PayloadTatico>(emptyPayload());
  const [cat, setCat] = useState<CatalogosTatica | null>(null);

  const carregar = useCallback(async () => {
    const catalogos = await cfgCatalogosTaticaGet();
    setCat(catalogos.dados);
    if (!isNovo && id) {
      const res = await trnEsquemaGet(id);
      setTitulo(res.dados.titulo);
      setTipoSituacaoId(res.dados.tipo_situacao.id);
      setPayload(res.dados.payload as PayloadTatico);
    } else {
      setTipoSituacaoId(catalogos.dados.tipos_situacao[0]?.id ?? '');
    }
  }, [id, isNovo]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function guardar() {
    if (isNovo) {
      const res = await trnEsquemaCreate({
        titulo,
        tipo_situacao_id: tipoSituacaoId,
        payload,
      });
      navigate(`/tatica/esquemas/${res.dados.id}`);
    } else if (id) {
      await trnEsquemaPatch(id, { titulo, payload });
      navigate(`/tatica/esquemas/${id}`);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="UI-TRN-02"
        title={isNovo ? 'Novo esquema' : titulo || 'Editor de esquema'}
        description="Canvas SVG nativo (ADR 13.008)."
        actions={
          <>
            <Link to="/tatica/esquemas" className="text-sm text-ink-muted">
              Voltar
            </Link>
            <button
              type="button"
              data-testid="guardar-esquema"
              className="rounded-md bg-mcfc-blue px-3 py-1.5 text-sm text-white"
              onClick={() => void guardar()}
            >
              Guardar
            </button>
          </>
        }
      />
      <div className="grid gap-4 max-w-4xl mb-4">
        <input
          className="rounded-md border border-line-soft px-3 py-2"
          placeholder="Título"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />
        <select
          className="rounded-md border border-line-soft px-3 py-2"
          value={tipoSituacaoId}
          onChange={(e) => setTipoSituacaoId(e.target.value)}
        >
          {cat?.tipos_situacao.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome}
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
    </div>
  );
}
