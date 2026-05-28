import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/shell/PageHeader';
import { pagContextosList } from '@/features/pagamentos/api';
import { useAuth } from '@/features/auth/AuthProvider';
import { useEffect, useState } from 'react';

/** UI-PAG-02 — Área PD. UC-PAG-01 */
export default function AreaPd() {
  const { sessao } = useAuth();
  const [contextoNome, setContextoNome] = useState('—');

  useEffect(() => {
    void pagContextosList().then((res) => {
      setContextoNome(res.dados[0]?.nome ?? '—');
    });
  }, []);

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <PageHeader
        eyebrow="UI-PAG-02"
        title="Pessoas Designadas"
        description={`Contexto activo: ${contextoNome}`}
      />
      <p className="text-sm text-ink-muted">
        Sessão: {sessao?.utilizador.email}
      </p>
      <Link
        to="/pd/registar"
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-mcfc-blue px-4 py-2 text-sm font-medium text-white hover:bg-mcfc-blue-deep"
        data-testid="pd-registar-link"
      >
        <Plus className="size-4" /> Registar pagamento
      </Link>
    </div>
  );
}
