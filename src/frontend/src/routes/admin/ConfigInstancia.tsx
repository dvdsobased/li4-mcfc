import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { cfgInstanciaGet, cfgInstanciaPatch } from '@/features/configuracao/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-CFG-01 */
export default function ConfigInstancia() {
  const [nome, setNome] = useState('');
  const [morada, setMorada] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const res = await cfgInstanciaGet();
      setNome(res.dados.nome_clube);
      setMorada(res.dados.morada ?? '');
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar.');
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setOk(false);
    try {
      await cfgInstanciaPatch({ nome_clube: nome, morada });
      setOk(true);
    } catch (err) {
      setErro(err instanceof ApiClientError ? err.message : 'Erro ao guardar.');
    }
  }

  return (
    <div className="max-w-xl">
      <PageHeader
        eyebrow="UI-CFG-01"
        title="Configuração da instância"
        description="Parâmetros globais do clube (RF-ORG-01)."
      />
      <form onSubmit={guardar} className="space-y-4">
        <label className="block text-sm">
          Nome do clube
          <input
            className="mt-1 w-full rounded-md border border-line-soft px-3 py-2"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          Morada
          <input
            className="mt-1 w-full rounded-md border border-line-soft px-3 py-2"
            value={morada}
            onChange={(e) => setMorada(e.target.value)}
          />
        </label>
        {erro && <p className="text-sm text-state-error">{erro}</p>}
        {ok && <p className="text-sm text-state-success">Guardado.</p>}
        <button
          type="submit"
          className="rounded-md bg-mcfc-blue px-4 py-2 text-sm text-white"
        >
          Guardar
        </button>
      </form>
    </div>
  );
}
