import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import {
  cfgBarGet,
  cfgBarPatch,
  cfgFlagsBarList,
  cfgFlagsBarPatch,
  type FuncionalidadeOpcional,
} from '@/features/configuracao/api';

/** UI-CFG-03 */
export default function ConfigBar() {
  const [nome, setNome] = useState('');
  const [flags, setFlags] = useState<FuncionalidadeOpcional[]>([]);

  const carregar = useCallback(async () => {
    const [bar, fl] = await Promise.all([cfgBarGet(), cfgFlagsBarList()]);
    setNome(bar.dados.nome_estabelecimento);
    setFlags(fl.dados);
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function guardarNome(e: React.FormEvent) {
    e.preventDefault();
    await cfgBarPatch({ nome_estabelecimento: nome });
  }

  async function toggle(slug: string, activa: boolean) {
    await cfgFlagsBarPatch([{ slug, activa }]);
    await carregar();
  }

  return (
    <div className="max-w-2xl space-y-8">
      <PageHeader
        eyebrow="UI-CFG-03"
        title="Configuração do bar"
        description="RF-BAR-14 — flags do BarModule."
      />
      <form onSubmit={guardarNome} className="space-y-2">
        <label className="block text-sm">
          Nome do estabelecimento
          <input
            className="mt-1 w-full rounded-md border border-line-soft px-3 py-2"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        </label>
        <button type="submit" className="rounded-md bg-mcfc-blue px-3 py-1.5 text-sm text-white">
          Guardar nome
        </button>
      </form>
      <section>
        <h2 className="text-sm font-semibold mb-2">Flags do bar</h2>
        <ul className="space-y-2">
          {flags.map((f) => (
            <li key={f.slug} className="flex justify-between rounded border border-line-soft p-2 text-sm">
              <span>{f.nome}</span>
              <input
                type="checkbox"
                checked={f.activa}
                onChange={(e) => void toggle(f.slug, e.target.checked)}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
