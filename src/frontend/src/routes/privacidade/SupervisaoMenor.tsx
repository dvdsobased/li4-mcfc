import { useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/features/auth/AuthProvider';
import { rgpdDefinirSupervisao } from '@/features/rgpd/api';
import { ApiClientError } from '@/lib/api-client';

const MENOR_PESSOA_SEED_ID = 'f0000001-0000-4000-8000-000000000001';

/** UI-RGP-03 · UC-RGP-02 — Supervisão de conta de menor. */
export default function SupervisaoMenor() {
  const { sessao } = useAuth();
  const [pessoaId, setPessoaId] = useState(MENOR_PESSOA_SEED_ID);
  const [activa, setActiva] = useState(true);
  const [resultado, setResultado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const supervisorId = sessao?.utilizador.id;
    if (!supervisorId) {
      setErro('Sessão inválida.');
      return;
    }
    setErro(null);
    setResultado(null);
    try {
      const res = await rgpdDefinirSupervisao(pessoaId, {
        supervisor_utilizador_id: supervisorId,
        activa,
      });
      setResultado(
        `Supervisão ${res.dados.activa ? 'activa' : 'inactiva'} (id ${res.dados.id}).`,
      );
    } catch (err) {
      setErro(
        err instanceof ApiClientError ? err.message : 'Erro ao guardar supervisão.',
      );
    }
  }

  return (
    <div className="max-w-xl" data-testid="rgp-supervisao-menor">
      <PageHeader
        eyebrow="UI-RGP-03 · UC-RGP-02"
        title="Acesso supervisionado de menor"
        description="Encarregado de educação define supervisão (RF-PES-05/06)."
      />
      <form onSubmit={(e) => void guardar(e)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="pessoa">ID pessoa (menor)</Label>
          <Input id="pessoa" value={pessoaId} onChange={(e) => setPessoaId(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={activa}
            onChange={(e) => setActiva(e.target.checked)}
          />
          Supervisão activa
        </label>
        <Button type="submit">Guardar supervisão</Button>
      </form>
      {erro && (
        <p className="text-sm text-state-error mt-4" role="alert">
          {erro}
        </p>
      )}
      {resultado && (
        <p className="text-sm mt-4" data-testid="rgp-supervisao-result">
          {resultado}
        </p>
      )}
    </div>
  );
}
