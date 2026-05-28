import { Construction } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

/** UI-SHL-07 — 501 / área deferred. */
export default function ErroIndisponivel() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-surface-paper border border-line-soft rounded-lg shadow-(--shadow-card) p-8">
        <div className="size-12 rounded-md bg-state-info-soft text-state-info flex items-center justify-center mb-5">
          <Construction className="size-6" />
        </div>
        <span className="text-stamp text-state-info">UI-SHL-07 · Indisponível</span>
        <h1 className="mt-2 mb-3 text-xl font-semibold">Indisponível nesta versão</h1>
        <p className="text-ink-body mb-6 leading-relaxed">
          Previsto para versão seguinte (RGPD, federativo ou comunicações). Na demonstração
          académica, utilize os fluxos MVP documentados em{' '}
          <code className="text-xs bg-muted px-1 rounded">21.demo.md</code>.
        </p>
        <Button asChild variant="outline">
          <Link to="/inicio">Voltar ao painel</Link>
        </Button>
      </div>
    </div>
  );
}
