import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { fedListarInscricoes, type InscricaoFpfResumo } from '@/features/federativo/api';
import { readContexto } from '@/lib/auth-storage';
import { ApiClientError } from '@/lib/api-client';

const TEMPORADA_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const ESCALAO_ID = '22222222-2222-4222-8222-222222222222';

/** UI-FED-01 */
export default function InscricoesFederativo() {
  const [lista, setLista] = useState<InscricaoFpfResumo[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const ctx = readContexto();
    const temporadaId = ctx?.temporada_id ?? TEMPORADA_ID;
    const escalaoId = ctx?.escalao_id ?? ESCALAO_ID;
    void (async () => {
      try {
        const res = await fedListarInscricoes(temporadaId, escalaoId);
        setLista(res.dados);
      } catch (e) {
        setErro(e instanceof ApiClientError ? e.message : 'Erro ao listar inscrições.');
      }
    })();
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="UI-FED-01"
        title="Inscrições FPF (stub)"
        description="Sem API FPF real — estados manuais para demonstração (ADR 13.007)."
      />
      {erro && <p className="text-state-error text-sm">{erro}</p>}
      <ul className="mt-4 space-y-2" data-testid="fed-inscricoes-lista">
        {lista.map((i) => (
          <li key={i.id} className="border border-line-soft rounded-md p-3 text-sm">
            <span className="font-medium">{i.pessoa_nome ?? i.pessoa_id}</span>
            {' — '}
            <span>{i.estado}</span>
            {i.numero_federado && <span className="text-ink-muted"> · {i.numero_federado}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
