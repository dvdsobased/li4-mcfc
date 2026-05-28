import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { barDespesaCreate, barSessaoGet } from '@/features/bar/api';
import type { SessaoBarDetalhe } from '@/features/bar/api';
import { ApiClientError } from '@/lib/api-client';
import { eur } from '@/lib/utils';

/** UI-BAR-02 — Sessão activa. UC-BAR-01/02 */
export default function BarSessaoActiva() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [sessao, setSessao] = useState<SessaoBarDetalhe | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (!id) {
      return;
    }
    const res = await barSessaoGet(id);
    setSessao(res.dados);
  }, [id]);

  useEffect(() => {
    void carregar().catch((e) => {
      setErro(e instanceof ApiClientError ? e.message : 'Sessão não encontrada.');
    });
  }, [carregar]);

  async function registarDespesa() {
    if (!id) {
      return;
    }
    setErro(null);
    try {
      await barDespesaCreate(id, {
        categoria_slug: 'aprovisionamento',
        valor: '10.00',
        descricao: 'Despesa demo E2E',
      });
      await carregar();
    } catch (e) {
      setErro(e instanceof ApiClientError ? e.message : 'Erro ao registar despesa.');
    }
  }

  if (!sessao) {
    return (
      <div className="p-4">
        <p className="text-sm text-ink-muted">{erro ?? 'A carregar…'}</p>
      </div>
    );
  }

  const liquido =
    Number(sessao.receita_estimada) - Number(sessao.total_despesas);

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <PageHeader
        eyebrow="UI-BAR-02"
        title={`Sessão ${sessao.id.slice(0, 8)}`}
        description={sessao.estado === 'aberta' ? 'Em curso' : 'Encerrada'}
      />

      {erro && (
        <p className="text-sm text-state-error" role="alert">
          {erro}
        </p>
      )}

      <div className="rounded-lg border-2 border-mcfc-green p-4 space-y-2">
        <p className="text-stamp text-mcfc-blue">Receita estimada</p>
        <p className="text-3xl font-bold text-mcfc-blue-deep tabular-nums">
          {eur(Number(sessao.receita_estimada))}
        </p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <span>Despesas: {eur(Number(sessao.total_despesas))}</span>
          <span>Líquido est.: {eur(liquido)}</span>
        </div>
      </div>

      <ul className="space-y-2" data-testid="bar-despesas-list">
        {sessao.despesas.map((d) => (
          <li
            key={d.id}
            className="flex justify-between rounded-md border border-line-soft p-2 text-sm"
          >
            <span>{d.descricao ?? d.categoria_nome}</span>
            <span className="font-mono">−{eur(Number(d.valor))}</span>
          </li>
        ))}
      </ul>

      {sessao.estado === 'aberta' && (
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            data-testid="bar-registar-despesa"
            onClick={() => void registarDespesa()}
          >
            Registar despesa
          </Button>
          <Button type="button" variant="outline" asChild>
            <Link to={`/bar/sessoes/${id}/mbway`}>MBWay</Link>
          </Button>
          <Button
            type="button"
            className="col-span-2"
            data-testid="bar-ir-fechar"
            onClick={() => navigate(`/bar/sessoes/${id}/fechar`)}
          >
            Fechar sessão
          </Button>
        </div>
      )}
    </div>
  );
}
