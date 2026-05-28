import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import {
  cfgFlagsList,
  cfgFlagsPatch,
  type FuncionalidadeOpcional,
} from '@/features/configuracao/api';

/** UI-CFG-02 */
export default function ConfigFuncionalidades() {
  const [flags, setFlags] = useState<FuncionalidadeOpcional[]>([]);

  const carregar = useCallback(async () => {
    const res = await cfgFlagsList();
    setFlags(res.dados);
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function toggle(slug: string, activa: boolean) {
    await cfgFlagsPatch([{ slug, activa }]);
    await carregar();
  }

  return (
    <div className="max-w-2xl">
      <PageHeader
        eyebrow="UI-CFG-02"
        title="Funcionalidades opcionais"
        description="Painel global (RF-AUD-09, ADR 13.002)."
      />
      <ul className="space-y-3">
        {flags.map((f) => (
          <li
            key={f.slug}
            className="flex items-start justify-between gap-4 rounded-md border border-line-soft p-3"
          >
            <div>
              <p className="font-medium">{f.nome}</p>
              <p className="text-xs text-ink-muted">{f.slug}</p>
              <p className="text-sm mt-1">{f.descricao}</p>
            </div>
            <label className="flex items-center gap-2 text-sm shrink-0">
              <input
                type="checkbox"
                checked={f.activa}
                onChange={(e) => void toggle(f.slug, e.target.checked)}
              />
              Activa
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
