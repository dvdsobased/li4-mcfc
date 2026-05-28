import type { ReactNode } from 'react';
import { Radio } from 'lucide-react';

interface JogoProps {
  children: ReactNode;
  evento: string;
  cronometro?: string;
}

/** LAYOUT-JOGO — modo campo (UI-OPC-04). */
export function Jogo({ children, evento, cronometro = '00:00' }: JogoProps) {
  return (
    <div className="flex flex-col min-h-screen layout-jogo">
      <header className="bg-mcfc-blue-deep text-white px-4 h-14 flex items-center gap-3 shadow-(--shadow-elevated)">
        <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-state-error text-white text-[11px] font-semibold uppercase tracking-wider">
          <Radio className="size-3 animate-pulse" />
          Modo em jogo
        </span>
        <div className="flex-1 truncate">
          <div className="font-display text-base font-semibold leading-tight truncate">
            {evento}
          </div>
        </div>
        <div className="font-mono text-xl tabular-nums font-bold">{cronometro}</div>
      </header>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
