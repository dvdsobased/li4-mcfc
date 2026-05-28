import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/AuthProvider';

/** UI-SHL-01 — Painel resumo pós-login. */
export default function Inicio() {
  const { sessao } = useAuth();

  return (
    <div>
      <PageHeader
        eyebrow="UI-SHL-01 · Painel resumo"
        title={`Olá, ${sessao?.utilizador.email ?? 'utilizador'}`}
        description="Navegue pelas áreas disponíveis no menu lateral conforme o seu papel e contexto activo."
      />
      <div className="grid gap-4 sm:grid-cols-2 max-w-2xl">
        {sessao?.capabilities.includes('pag.pagamento.validar') && (
          <Button asChild className="justify-start h-auto py-4 px-5">
            <Link to="/pagamentos/validar" data-testid="nav-pagamentos-validar">
              Validar pagamentos
            </Link>
          </Button>
        )}
        {sessao?.capabilities.includes('campo.evento.listar') && (
          <Button asChild variant="outline" className="justify-start h-auto py-4 px-5">
            <Link to="/campo/eventos" data-testid="nav-campo-eventos">
              Eventos de campo
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
