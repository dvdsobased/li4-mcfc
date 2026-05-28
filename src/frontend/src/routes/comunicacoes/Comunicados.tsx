import { Megaphone, Pin, Plus } from 'lucide-react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';

const COMUNICADOS = [
  {
    id: 'com-2026-019',
    pinned: true,
    titulo: 'Sessão festa fim de época — 14 Junho',
    autor: 'Direcção',
    data: '2026-05-26',
    publico: 'Todos',
    excerto:
      'Convocamos todos os sócios, atletas, EE e amigos para a tradicional festa de fim de época.',
  },
  {
    id: 'com-2026-018',
    pinned: false,
    titulo: 'Treino aberto Sub-13 — Sábado 30/05',
    autor: 'Filipe Sousa · Treinador Sub-13',
    data: '2026-05-24',
    publico: 'EE Sub-13',
    excerto: 'Convidamos os EE a assistirem ao treino de sábado.',
  },
];

/** UI-COM-01 — read-only mock (API deferred). */
export default function Comunicados() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="UI-COM-01 · Comunicações · API deferred"
        title="Comunicados oficiais"
        description="Wireframe MVP; contrato REST em evolução (14 v4)."
        actions={
          <Button variant="primary" disabled title="API deferred">
            <Plus className="size-4" /> Novo comunicado
          </Button>
        }
      />
      <div className="rounded-md border border-state-info bg-state-info-soft p-3 mb-5 text-xs text-mcfc-blue-deep">
        Módulo só leitura — dados estáticos para demonstração à banca.
      </div>
      <div className="space-y-3">
        {COMUNICADOS.map((c) => (
          <article
            key={c.id}
            className={`rounded-lg border border-line-soft p-4 ${c.pinned ? 'border-l-4 border-l-mcfc-blue' : ''}`}
          >
            <div className="flex items-center gap-2 mb-2 text-xs">
              {c.pinned && (
                <span className="inline-flex items-center gap-1 text-mcfc-blue">
                  <Pin className="size-3" /> Fixo
                </span>
              )}
              <span className="rounded bg-surface-muted px-2 py-0.5">{c.publico}</span>
            </div>
            <h3 className="font-bold text-mcfc-blue-deep text-lg mb-1.5">{c.titulo}</h3>
            <p className="text-sm text-ink-body mb-3">{c.excerto}</p>
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span className="flex items-center gap-2">
                <Megaphone className="size-3.5" />
                {c.autor}
              </span>
              <span className="font-mono">{c.data}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
