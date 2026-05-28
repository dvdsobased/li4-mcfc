import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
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

/** UI-PAG-07 — Pagar quota (sócio). UC-PAG-01 */
export default function SocioPagar() {
  const navigate = useNavigate();
  const { confirmContexto, sessao } = useAuth();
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

      const pagadorId = sessao?.utilizador.pessoa_id ?? PAGADOR_SOCIO_SEED_ID;

      const created = await pagamentosCreate({
        contexto_pagamento_id: CONTEXTO_QUOTAS_SEED_ID,
        pagador_pessoa_id: pagadorId,
        valor: '15.00',
        canal: 'mbway',
        periodo_referencia: referencia || '2025/2026',
      });

      if (ficheiro) {
        await pagamentosComprovativoUpload(created.dados.id, ficheiro);
      }

      navigate('/socio/movimentos');
    } catch (err) {
      setErro(
        err instanceof ApiClientError
          ? err.message
          : 'Não foi possível submeter o pagamento.',
      );
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <div className="p-4 space-y-4">
      <span className="text-stamp text-mcfc-blue-bright">UI-PAG-07</span>
      <h1 className="text-xl font-display font-bold">Pagar quota</h1>
      <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
        <div className="rounded-lg border border-line-soft p-4">
          <div className="text-sm text-ink-muted">Quota Sócio</div>
          <div className="text-2xl font-bold text-mcfc-blue-deep">15,00 €</div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ref">Referência MBWay</Label>
          <Input
            id="ref"
            value={referencia}
            onChange={(e) => setReferencia(e.target.value)}
            data-testid="socio-pagar-referencia"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="comp">Comprovativo</Label>
          <Input
            id="comp"
            type="file"
            accept="image/*,application/pdf"
            onChange={(e) => setFicheiro(e.target.files?.[0] ?? null)}
            data-testid="socio-pagar-comprovativo"
          />
        </div>
        {erro && (
          <p className="text-sm text-state-error" role="alert">
            {erro}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={aEnviar} data-testid="socio-pagar-submeter">
          Submeter
        </Button>
      </form>
    </div>
  );
}
