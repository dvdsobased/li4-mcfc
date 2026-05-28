import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import {
  campoEventoExerciciosAnexar,
  campoEventoExerciciosList,
  trnExerciciosList,
  type Exercicio,
} from '@/features/tatica/api';

/** UI-OPC-06 */
export default function AnexarExercicios() {
  const { id: eventoId } = useParams();
  const [exercicios, setExercicios] = useState<Exercicio[]>([]);
  const [anexados, setAnexados] = useState<string[]>([]);
  const [sel, setSel] = useState('');

  const carregar = useCallback(async () => {
    if (!eventoId) return;
    const [cat, ev] = await Promise.all([
      trnExerciciosList(),
      campoEventoExerciciosList(eventoId),
    ]);
    setExercicios(cat.dados);
    setAnexados(ev.dados.map((x) => x.exercicio_id));
  }, [eventoId]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function anexar() {
    if (!eventoId || !sel) return;
    await campoEventoExerciciosAnexar(eventoId, [
      { exercicio_id: sel, posicao_sessao: anexados.length + 1 },
    ]);
    await carregar();
    setSel('');
  }

  return (
    <div className="max-w-xl">
      <PageHeader
        eyebrow="UI-OPC-06"
        title="Exercícios do treino"
        description="Anexar drills ao evento (UC-TRN-02)."
      />
      <div className="flex gap-2 mb-4">
        <select
          className="flex-1 rounded-md border border-line-soft px-3 py-2 text-sm"
          value={sel}
          onChange={(e) => setSel(e.target.value)}
        >
          <option value="">Seleccionar exercício…</option>
          {exercicios.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {ex.titulo}
            </option>
          ))}
        </select>
        <button
          type="button"
          data-testid="anexar-exercicio"
          className="rounded-md bg-mcfc-blue px-3 py-2 text-sm text-white"
          onClick={() => void anexar()}
        >
          Anexar
        </button>
      </div>
      <ul className="space-y-2 text-sm">
        {anexados.map((eid) => {
          const ex = exercicios.find((x) => x.id === eid);
          return (
            <li key={eid} className="rounded border border-line-soft p-2">
              {ex?.titulo ?? eid}
            </li>
          );
        })}
      </ul>
      {eventoId && (
        <Link to={`/campo/eventos/${eventoId}`} className="text-sm text-mcfc-blue mt-4 inline-block">
          Voltar ao evento
        </Link>
      )}
    </div>
  );
}
