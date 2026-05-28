import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { rgpdCriarPedido } from '@/features/rgpd/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-RGP-01 */
export default function PedidoRgpd() {
  const navigate = useNavigate();
  const [tipo, setTipo] = useState<'acesso' | 'portabilidade' | 'conformidade'>('portabilidade');
  const [pessoaId, setPessoaId] = useState('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee');
  const [descricao, setDescricao] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [aEnviar, setAEnviar] = useState(false);

  async function submeter(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setAEnviar(true);
    try {
      const res = await rgpdCriarPedido({ tipo, pessoa_id: pessoaId, descricao: descricao || undefined });
      navigate(`/privacidade/exportacoes/${res.dados.exportacao_id}`);
    } catch (err) {
      setErro(err instanceof ApiClientError ? err.message : 'Erro ao submeter pedido.');
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <div className="max-w-xl">
      <PageHeader
        eyebrow="UI-RGP-01 · Privacidade"
        title="Pedido do titular dos dados"
        description="Demonstração académica (ADR 13.006) — não conforme para produção."
      />
      <p className="text-sm text-state-warn mb-4 rounded-md border border-state-warn bg-state-warn-soft p-3">
        Implementação para avaliação LI4; não substitui parecer jurídico nem validação com o clube.
      </p>
      <form onSubmit={(e) => void submeter(e)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="tipo">Tipo de pedido</Label>
          <select
            id="tipo"
            className="flex h-10 w-full rounded-md border border-line-strong bg-surface-paper px-3 text-sm"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as typeof tipo)}
          >
            <option value="acesso">Acesso</option>
            <option value="portabilidade">Portabilidade</option>
            <option value="conformidade">Conformidade</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pessoa">ID pessoa (titular)</Label>
          <Input id="pessoa" value={pessoaId} onChange={(e) => setPessoaId(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="desc">Descrição</Label>
          <Input id="desc" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </div>
        {erro && (
          <p className="text-sm text-state-error" role="alert">
            {erro}
          </p>
        )}
        <Button type="submit" disabled={aEnviar} data-testid="rgp-submeter-pedido">
          {aEnviar ? 'A processar…' : 'Submeter pedido'}
        </Button>
      </form>
    </div>
  );
}
