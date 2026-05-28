import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { NavGroupDef } from '@/lib/nav-mestre';
import { Sidebar } from '@/components/shell/Sidebar';
import { cn } from '@/lib/utils';

type MobileNavDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  grupos: NavGroupDef[];
};

/** UI-SHL-04 — drawer de navegação em mobile. */
export function MobileNavDrawer({ open, onOpenChange, grupos }: MobileNavDrawerProps) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <button
        type="button"
        className="absolute inset-0 bg-ink-strong/40"
        aria-label="Fechar menu"
        onClick={() => onOpenChange(false)}
      />
      <div
        className={cn(
          'absolute inset-y-0 left-0 w-[min(18rem,88vw)] bg-surface-paper shadow-(--shadow-overlay)',
          'flex flex-col',
        )}
      >
        <div className="flex items-center justify-between px-4 h-14 border-b border-line-soft">
          <span className="text-stamp text-mcfc-blue-bright">UI-SHL-04</span>
          <button
            type="button"
            className="size-9 rounded-md flex items-center justify-center hover:bg-mcfc-blue-tint"
            aria-label="Fechar"
            onClick={() => onOpenChange(false)}
          >
            <X className="size-5" />
          </button>
        </div>
        <Sidebar grupos={grupos} className="w-full border-r-0 flex-1" />
      </div>
    </div>
  );
}
