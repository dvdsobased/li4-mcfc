import { FormEvent, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { temporadaAbrir, temporadaAbrirDryRun } from '@/features/organizacao/api';
import { ApiClientError } from '@/lib/api-client';

export default function AbrirTemporada() {
  const [nome, setNome] = useState('2026/2027');
  const [dataInicio, setDataInicio] = useState('2026-07-01');
  const [simulacaoId, setSimulacaoId] = useState<string | null>(null);
  const [resumo, setResumo] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  async function simular(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setOk(null);
    try {
      const res = await temporadaAbrirDryRun({ nome, data_inicio: dataInicio });
      setSimulacaoId(res.dados.simulacao_id);
      setResumo(JSON.stringify(res.dados.resumo, null, 2));
    } catch (err) {
      setErro(err instanceof ApiClientError ? err.message : 'Erro na simulação.');
    }
  }

  async function executar() {
    if (!simulacaoId) {
      setErro('Execute a simulação (dry-run) antes de abrir.');
      return;
    }
    setErro(null);
    try {
      const res = await temporadaAbrir({
        nome,
        data_inicio: dataInicio,
        simulacao_id: simulacaoId,
      });
      setOk(`Temporada ${res.dados.nome} aberta (${res.dados.temporada_id}).`);
    } catch (err) {
      setErro(err instanceof ApiClientError ? err.message : 'Erro ao abrir temporada.');
    }
  }

  return (
    <div className="max-w-xl">
      <PageHeader
        title="Abrir nova temporada"
        description="Dry-run obrigatório antes de executar o rollover (ADR 13.004)."
      />
      <form className="space-y-4 mb-6" onSubmit={(e) => void simular(e)}>
        <div>
          <Label htmlFor="nome">Nome</Label>
          <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="inicio">Data início</Label>
          <Input
            id="inicio"
            type="date"
            value={dataInicio}
            onChange={(e) => setDataInicio(e.target.value)}
            required
          />
        </div>
        <Button type="submit" variant="outline" data-testid="btn-dry-run">
          Simular (dry-run)
        </Button>
      </form>
      {resumo && (
        <pre className="text-xs bg-surface-muted p-3 rounded-md overflow-auto mb-4 max-h-48">
          {resumo}
        </pre>
      )}
      <Button
        type="button"
        onClick={() => void executar()}
        disabled={!simulacaoId}
        data-testid="btn-executar-temporada"
      >
        Executar abertura
      </Button>
      {erro && <p className="text-sm text-state-error mt-4" role="alert">{erro}</p>}
      {ok && <p className="text-sm text-mcfc-green-deep mt-4" role="status">{ok}</p>}
    </div>
  );
}
