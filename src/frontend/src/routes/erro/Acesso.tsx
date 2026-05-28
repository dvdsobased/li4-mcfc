import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';
import { Button } from '@/components/ui/button';

/** UI-SHL-05 — 401/403 permissão. */
export default function ErroAcesso() {
  const { sessao } = useAuth();

  return (
    <div className="min-h-[50vh] flex items-center justify-center p-6">
      <div className="max-w-lg w-full bg-surface-paper border border-line-soft rounded-lg shadow-(--shadow-card) p-8">
        <div className="size-12 rounded-md bg-state-error-soft text-state-error flex items-center justify-center mb-5">
          <ShieldAlert className="size-6" />
        </div>
        <span className="text-stamp text-state-error">UI-SHL-05 · 403</span>
        <h1 className="mt-2 mb-3 text-xl font-semibold">Sem permissão para este recurso</h1>
        <p className="text-ink-body mb-2 leading-relaxed">
          A sua sessão ({sessao?.utilizador.email ?? '—'}) não tem a capability necessária
          para esta operação no contexto activo.
        </p>
        <p className="text-ink-muted text-sm leading-relaxed mb-6">
          Verifique o contexto activo (temporada, escalão ou área) — o seu papel pode
          só ser válido noutro âmbito.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="primary" onClick={() => window.history.back()}>
            Voltar
          </Button>
          <Button asChild variant="outline">
            <Link to="/inicio">Painel resumo</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
