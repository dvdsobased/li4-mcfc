import type { ReactNode } from 'react';
import { Sidebar } from '@/components/shell/Sidebar';
import { Topbar } from '@/components/shell/Topbar';
import type { NavGroupDef } from '@/lib/nav-mestre';
import type { McfcContexto, UtilizadorSessao } from '@/types/api';

type AdminDesktopProps = {
  children: ReactNode;
  grupos: NavGroupDef[];
  utilizador: UtilizadorSessao;
  contexto: McfcContexto;
  onOpenContexto: () => void;
  onLogout: () => void;
};

/** UI-SHL-01 — shell admin desktop. */
export function AdminDesktop({
  children,
  grupos,
  utilizador,
  contexto,
  onOpenContexto,
  onLogout,
}: AdminDesktopProps) {
  return (
    <div className="flex flex-col min-h-screen bg-surface-base">
      <Topbar
        variant="desktop"
        utilizador={utilizador}
        contexto={contexto}
        onOpenContexto={onOpenContexto}
        onLogout={onLogout}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar grupos={grupos} />
        <main className="flex-1 overflow-auto px-6 py-8 lg:px-8 max-w-[1200px]">{children}</main>
      </div>
    </div>
  );
}
