import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  pagContextosList,
  pagamentosComprovativoUpload,
  pagamentosCreate,
} from '@/features/pagamentos/api';
import { ApiClientError } from '@/lib/api-client';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  CONTEXTO_QUOTAS_SEED_ID,
  PAGADOR_SOCIO_SEED_ID,
  TEMPORADA_SEED_ID,
} from '@/lib/mcfc-contexto';

/** UI-PAG-03 — Registar pagamento (PD). UC-PAG-01 */
export default function RegistarPagamento() {
  const navigate = useNavigate();
  const { confirmContexto } = useAuth();
  const [valor, setValor] = useState('15.00');
  const [referencia, setReferencia] = useState('');
  const [ficheiro, setFicheiro] = useState<File | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aEnviar, setAEnviar] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAEnviar(true);
    setErro(null);
    try {
      await confirmContexto({
        temporada_id: TEMPORADA_SEED_ID,
        contexto_pagamento_id: CONTEXTO_QUOTAS_SEED_ID,
      });
      await pagContextosList();

      const created = await pagamentosCreate({
        contexto_pagamento_id: CONTEXTO_QUOTAS_SEED_ID,
        pagador_pessoa_id: PAGADOR_SOCIO_SEED_ID,
        valor,
        canal: 'mbway',
        periodo_referencia: referencia || '2025/2026',
      });

      if (ficheiro) {
        await pagamentosComprovativoUpload(created.dados.id, ficheiro);
      }

      navigate('/pagamentos/validar');
    } catch (err) {
      setErro(
        err instanceof ApiClientError
          ? err.message
          : 'Não foi possível registar o pagamento.',
      );
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <div className="p-4 max-w-lg mx-auto">
      <PageHeader eyebrow="UI-PAG-03" title="Registar pagamento" />
      <form className="space-y-4 mt-4" onSubmit={(e) => void handleSubmit(e)}>
        <div className="space-y-1.5">
          <Label htmlFor="valor">Valor (€)</Label>
          <Input
            id="valor"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            className="font-mono"
            data-testid="pagamento-valor"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="referencia">Referência</Label>
          <Input
            id="referencia"
            value={referencia}
            onChange={(e) => setReferencia(e.target.value)}
            placeholder="MBW-…"
            data-testid="pagamento-referencia"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="comprovativo">Comprovativo</Label>
          <Input
            id="comprovativo"
            type="file"
            accept="image/*,application/pdf"
            onChange={(e) => setFicheiro(e.target.files?.[0] ?? null)}
            data-testid="pagamento-comprovativo"
          />
        </div>
        {erro && (
          <p className="text-sm text-state-error" role="alert">
            {erro}
          </p>
        )}
        <Button type="submit" disabled={aEnviar} data-testid="pagamento-submeter">
          {aEnviar ? 'A registar…' : 'Registar'}
        </Button>
      </form>
    </div>
  );
}
