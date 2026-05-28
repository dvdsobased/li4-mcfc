import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Receipt, CreditCard } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/utils';

const TABS = [
  { rota: '/socio', icone: Home, rotulo: 'Início' },
  { rota: '/socio/movimentos', icone: Receipt, rotulo: 'Movimentos' },
  { rota: '/socio/pagar', icone: CreditCard, rotulo: 'Pagar' },
];

type SocioMobileProps = {
  children: ReactNode;
};

/** UI-PAG-05/07 — shell sócio com tabs inferiores. */
export function SocioMobile({ children }: SocioMobileProps) {
  const { sessao } = useAuth();

  return (
    <div className="flex flex-col min-h-full bg-surface-base">
      <header className="bg-surface-paper border-b border-line-soft px-4 h-14 flex items-center justify-between shrink-0">
        <Logo size="sm" />
        <div className="text-right leading-tight">
          <div className="text-xs font-semibold text-ink-strong">
            {sessao?.utilizador.email.split('@')[0] ?? 'Sócio'}
          </div>
          <div className="text-[10px] text-ink-muted">Área sócio</div>
        </div>
      </header>
      <div className="flex-1 overflow-auto pb-20">{children}</div>
      <nav className="fixed bottom-0 inset-x-0 bg-surface-paper border-t border-line-soft shadow-(--shadow-elevated) z-10">
        <ul className="grid grid-cols-3">
          {TABS.map((t) => {
            const Icon = t.icone;
            return (
              <li key={t.rota}>
                <NavLink
                  to={t.rota}
                  end={t.rota === '/socio'}
                  className={({ isActive }) =>
                    cn(
                      'flex flex-col items-center justify-center gap-1 py-3 text-[11px] font-medium',
                      isActive
                        ? 'text-mcfc-blue border-t-2 border-mcfc-blue -mt-px'
                        : 'text-ink-muted',
                    )
                  }
                >
                  <Icon className="size-5" />
                  <span>{t.rotulo}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
