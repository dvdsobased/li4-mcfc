import { ToggleLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

/** UI-SHL-06 — funcionalidade opcional desactivada (13.002). */
export default function ErroFuncionalidade() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-surface-paper border border-line-soft rounded-lg shadow-(--shadow-card) p-8">
        <div className="size-12 rounded-md bg-state-warn-soft text-state-warn flex items-center justify-center mb-5">
          <ToggleLeft className="size-6" />
        </div>
        <span className="text-stamp text-state-warn">UI-SHL-06 · Flag desactivada</span>
        <h1 className="mt-2 mb-3 text-xl font-semibold">Funcionalidade não activa</h1>
        <p className="text-ink-body mb-6 leading-relaxed">
          Esta funcionalidade está desactivada na configuração da instância. Contacte um
          administrador para activar a flag correspondente.
        </p>
        <Button asChild variant="outline">
          <Link to="/inicio">Voltar ao painel</Link>
        </Button>
      </div>
    </div>
  );
}
