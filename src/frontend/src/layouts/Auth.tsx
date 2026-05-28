import type { ReactNode } from 'react';
import { Logo } from '@/components/brand/Logo';

export function Auth({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 grid lg:grid-cols-[1.1fr_1fr]">
        <aside className="hidden lg:flex relative bg-mcfc-blue-deep text-white flex-col justify-between p-12 overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 30% 20%, #ffffff 0, transparent 60%), radial-gradient(circle at 70% 80%, #2f8a3f 0, transparent 55%)',
            }}
          />
          <img
            aria-hidden
            src="/emblema.png"
            alt=""
            className="pointer-events-none absolute -bottom-20 -right-20 h-[420px] w-auto object-contain opacity-15"
          />
          <div className="relative">
            <Logo size="xl" />
            <div className="mt-8">
              <span className="text-stamp text-mcfc-blue-tint">Fundado em 1981</span>
              <h1 className="font-display text-white mt-2 text-4xl leading-[1.05] tracking-tight">
                Monte&nbsp;Córdova
                <br />
                Futebol Clube
              </h1>
              <p className="mt-4 text-mcfc-blue-tint max-w-md leading-relaxed">
                Plataforma de gestão integrada — formação, sócios, eventos e operação
                financeira do clube.
              </p>
            </div>
          </div>
          <div className="relative text-xs text-mcfc-blue-tint font-mono">
            produção
          </div>
        </aside>

        <section className="flex items-center justify-center p-8 bg-surface-paper">
          <div className="w-full max-w-md">{children}</div>
        </section>
      </div>
    </div>
  );
}
