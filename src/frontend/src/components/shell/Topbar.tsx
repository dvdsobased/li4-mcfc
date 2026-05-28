import { ChevronDown, LogOut, Menu, User } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/button';
import type { McfcContexto, UtilizadorSessao } from '@/types/api';
import { cn } from '@/lib/utils';
import { formatContextoLabel } from '@/lib/format-contexto';

type TopbarProps = {
  variant?: 'desktop' | 'mobile';
  utilizador: UtilizadorSessao;
  contexto: McfcContexto;
  onOpenContexto: () => void;
  onLogout: () => void;
  onOpenMenu?: () => void;
  className?: string;
};

export function Topbar({
  variant = 'desktop',
  utilizador,
  contexto,
  onOpenContexto,
  onLogout,
  onOpenMenu,
  className,
}: TopbarProps) {
  const isMobile = variant === 'mobile';

  return (
    <header
      className={cn(
        'flex items-center justify-between border-b border-line-soft bg-surface-paper shrink-0',
        isMobile ? 'px-4 h-14' : 'px-6 h-16',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        {onOpenMenu && (
          <button
            type="button"
            className="size-9 rounded-md flex items-center justify-center text-ink-body hover:bg-mcfc-blue-tint"
            aria-label="Abrir menu"
            onClick={onOpenMenu}
          >
            <Menu className="size-5" />
          </button>
        )}
        <Logo size={isMobile ? 'sm' : 'md'} />
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onOpenContexto}
          className={cn(
            'inline-flex items-center gap-2 rounded-md border border-mcfc-blue-tint bg-mcfc-blue-tint/40',
            'px-3 h-9 text-sm text-mcfc-blue-deep font-medium hover:bg-mcfc-blue-tint',
            isMobile && 'h-8 px-2 text-xs max-w-[52vw]',
          )}
        >
          <span className="text-stamp text-mcfc-blue-bright pr-1 border-r border-mcfc-blue-bright/40 mr-1 hidden sm:inline">
            Contexto
          </span>
          <span className="truncate">{formatContextoLabel(contexto)}</span>
          <ChevronDown className="size-3.5 opacity-70 shrink-0" />
        </button>
        <div className="hidden md:flex items-center gap-2 pl-3 ml-1 border-l border-line-soft">
          <div className="h-8 w-8 rounded-full bg-mcfc-blue-tint flex items-center justify-center">
            <User className="size-4 text-mcfc-blue-deep" />
          </div>
          <div className="flex flex-col leading-tight max-w-[20ch]">
            <span className="text-sm font-semibold text-ink-strong truncate">
              {utilizador.email}
            </span>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Terminar sessão"
          onClick={onLogout}
        >
          <LogOut className="size-4" />
        </Button>
      </div>
    </header>
  );
}
