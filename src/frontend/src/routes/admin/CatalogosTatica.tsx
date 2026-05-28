import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { cfgCatalogosTaticaGet, type CatalogosTatica } from '@/features/configuracao/api';

/** UI-CFG-04 */
export default function CatalogosTatica() {
  const [cat, setCat] = useState<CatalogosTatica | null>(null);

  useEffect(() => {
    void cfgCatalogosTaticaGet().then((r) => setCat(r.dados));
  }, []);

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="UI-CFG-04"
        title="Catálogos táticos"
        description="Consulta read-only dos seeds (ADR 13.008 D3)."
      />
      {cat && (
        <div className="grid md:grid-cols-2 gap-6 text-sm">
          <Catalogo titulo="Peças" itens={cat.tipos_peca.map((p) => p.nome)} />
          <Catalogo titulo="Setas" itens={cat.tipos_seta.map((s) => s.nome)} />
          <Catalogo titulo="Situações" itens={cat.tipos_situacao.map((s) => s.nome)} />
          <Catalogo
            titulo="Categorias de exercício"
            itens={cat.categorias_exercicio.map((c) => c.nome)}
          />
        </div>
      )}
    </div>
  );
}

function Catalogo({ titulo, itens }: { titulo: string; itens: string[] }) {
  return (
    <div className="rounded-md border border-line-soft p-3">
      <h2 className="font-semibold mb-2">{titulo}</h2>
      <ul className="list-disc pl-4 space-y-0.5 text-ink-muted">
        {itens.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </div>
  );
}
