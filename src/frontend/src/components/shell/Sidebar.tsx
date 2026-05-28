import { NavLink } from 'react-router-dom';
import { Lock } from 'lucide-react';
import type { NavGroupDef } from '@/lib/nav-mestre';
import { cn } from '@/lib/utils';

type SidebarProps = {
  grupos: NavGroupDef[];
  className?: string;
};

export function Sidebar({ grupos, className }: SidebarProps) {
  return (
    <aside
      className={cn(
        'w-60 border-r border-line-soft bg-surface-paper flex flex-col shrink-0',
        className,
      )}
    >
      <nav className="flex-1 overflow-auto py-4" aria-label="Navegação principal">
        {grupos.map((g) => (
          <div key={g.id} className="px-3 mb-5">
            <div className="text-stamp px-3 mb-2 text-mcfc-blue-bright">{g.rotulo}</div>
            <ul className="flex flex-col gap-0.5">
              {g.items.map((item) => (
                <li key={item.id}>
                  <NavLink
                    to={item.rota}
                    end={item.rota === '/inicio'}
                    data-testid={`nav-${item.id}`}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between gap-2 rounded-md px-3 h-9 text-sm transition-colors',
                        isActive
                          ? 'bg-mcfc-blue text-white font-semibold'
                          : 'text-ink-body hover:bg-mcfc-blue-tint/60 hover:text-mcfc-blue-deep',
                        item.stub && 'opacity-70',
                      )
                    }
                  >
                    <span className="truncate">{item.rotulo}</span>
                    {item.stub && <Lock className="size-3.5 opacity-70 shrink-0" aria-hidden />}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-line-soft p-4">
        <div className="text-stamp mb-1">Versão</div>
        <div className="text-xs text-ink-muted font-mono">MCFC Platform</div>
      </div>
    </aside>
  );
}
