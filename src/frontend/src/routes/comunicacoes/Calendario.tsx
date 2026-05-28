import { PageHeader } from '@/components/shell/PageHeader';

const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const SEMANA = [
  { dia: 27, eventos: [{ titulo: 'Treino Sub-15', hora: '18:30' }] },
  { dia: 28 },
  { dia: 29 },
  { dia: 30, eventos: [{ titulo: 'Jogo Sub-15', hora: '16:00' }] },
  { dia: 31, eventos: [{ titulo: 'Jogo Sénior', hora: '11:00' }] },
  { dia: 1 },
  { dia: 2 },
];

/** UI-COM-02 — calendário editorial read-only. */
export default function Calendario() {
  return (
    <div className="max-w-4xl">
      <PageHeader
        eyebrow="UI-COM-02 · Comunicações · API deferred"
        title="Calendário do clube"
        description="Vista mensal agregada — mock estático na Etapa 3."
      />
      <div className="rounded-lg border border-line-soft p-4">
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-ink-muted mb-2">
          {DIAS.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {SEMANA.map((c) => (
            <div
              key={c.dia}
              className="min-h-20 rounded border border-line-soft p-2 text-left"
            >
              <span className="font-mono text-xs">{c.dia}</span>
              {c.eventos?.map((ev) => (
                <p key={ev.titulo} className="mt-1 text-[10px] text-mcfc-blue-deep">
                  {ev.hora} {ev.titulo}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
