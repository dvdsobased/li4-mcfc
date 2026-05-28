import type { ReactNode } from 'react';
import { ChevronLeft, Menu } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Topbar } from '@/components/shell/Topbar';
import type { NavGroupDef } from '@/lib/nav-mestre';
import type { McfcContexto, UtilizadorSessao } from '@/types/api';
import { cn } from '@/lib/utils';

type OperationMobileProps = {
  children: ReactNode;
  grupos: NavGroupDef[];
  utilizador: UtilizadorSessao;
  contexto: McfcContexto;
  titulo?: string;
  voltar?: boolean;
  onVoltar?: () => void;
  onOpenMenu: () => void;
  onOpenContexto: () => void;
  onLogout: () => void;
};

/** UI-SHL-02 — shell operação mobile. */
export function OperationMobile({
  children,
  grupos,
  utilizador,
  contexto,
  titulo,
  voltar = false,
  onVoltar,
  onOpenMenu,
  onOpenContexto,
  onLogout,
}: OperationMobileProps) {
  void grupos;

  return (
    <div className="flex flex-col min-h-screen bg-surface-base">
      {titulo || voltar ? (
        <header className="bg-surface-paper border-b border-line-soft px-3 h-14 flex items-center gap-3 shrink-0">
          {voltar ? (
            <button
              type="button"
              className="size-9 -ml-1 rounded-md flex items-center justify-center text-ink-body hover:bg-mcfc-blue-tint"
              aria-label="Voltar"
              onClick={onVoltar}
            >
              <ChevronLeft className="size-5" />
            </button>
          ) : (
            <button
              type="button"
              className="size-9 -ml-1 rounded-md flex items-center justify-center text-ink-body hover:bg-mcfc-blue-tint"
              aria-label="Menu"
              onClick={onOpenMenu}
            >
              <Menu className="size-5" />
            </button>
          )}
          <div className="flex-1 min-w-0">
            {titulo ? (
              <div className="font-display text-base font-semibold text-mcfc-blue-deep truncate">
                {titulo}
              </div>
            ) : (
              <Logo size="sm" />
            )}
          </div>
        </header>
      ) : (
        <Topbar
          variant="mobile"
          utilizador={utilizador}
          contexto={contexto}
          onOpenContexto={onOpenContexto}
          onLogout={onLogout}
          onOpenMenu={onOpenMenu}
        />
      )}
      <main className={cn('flex-1 overflow-auto', !titulo && 'pb-4')}>{children}</main>
      {!titulo && (
        <div className="md:hidden fixed bottom-4 right-4 z-40">
          <button
            type="button"
            onClick={onOpenMenu}
            className="size-12 rounded-full bg-mcfc-blue text-white shadow-(--shadow-elevated) flex items-center justify-center"
            aria-label="Abrir menu"
          >
            <Menu className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}
