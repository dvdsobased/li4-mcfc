import { useCallback, useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  auditoriaExportar,
  auditoriaList,
  type EventoAuditoria,
} from '@/features/organizacao/api';
import { ApiClientError } from '@/lib/api-client';

export default function Auditoria() {
  const [lista, setLista] = useState<EventoAuditoria[]>([]);
  const [meta, setMeta] = useState({ total: 0, pagina: 1, total_paginas: 1 });
  const [facetas, setFacetas] = useState<{
    tipos_evento: Array<{ tipo_evento: string; total: number }>;
    actores: Array<{ actor_id: string; email: string; nome: string; total: number }>;
  } | null>(null);
  const [tipoEvento, setTipoEvento] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [exportMsg, setExportMsg] = useState<string | null>(null);

  const carregar = useCallback(
    async (pagina = 1) => {
      try {
        const res = await auditoriaList({
          tipo_evento: tipoEvento || undefined,
          pagina,
          limite: 25,
        });
        setLista(res.dados);
        setMeta(res.meta);
        setFacetas(res.facetas);
      } catch (e) {
        setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar auditoria.');
      }
    },
    [tipoEvento],
  );

  useEffect(() => {
    void carregar(1);
  }, [carregar]);

  async function exportarJson() {
    setExportMsg(null);
    try {
      const res = await auditoriaExportar({
        tipo_evento: tipoEvento || undefined,
      });
      const blob = new Blob([JSON.stringify(res, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `auditoria-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportMsg(`${res.total} eventos exportados.`);
    } catch (e) {
      setExportMsg(
        e instanceof ApiClientError ? e.message : 'Erro ao exportar trilho.',
      );
    }
  }

  return (
    <div className="max-w-5xl">
      <PageHeader
        eyebrow="UI-AUD-03"
        title="Trilho de auditoria"
        description="UC-AUD-01 — leitura append-only com filtros e facetas (Onda 25)."
        actions={
          <Button type="button" variant="secondary" onClick={() => void exportarJson()} data-testid="aud-export-json">
            Exportar JSON
          </Button>
        }
      />
      <div className="flex flex-wrap gap-4 mb-4 items-end">
        <div>
          <Label htmlFor="filtro-tipo">Tipo de evento</Label>
          <Input
            id="filtro-tipo"
            value={tipoEvento}
            onChange={(e) => setTipoEvento(e.target.value)}
            placeholder="ex. org.papel.atribuir"
            data-testid="aud-filtro-tipo"
          />
        </div>
        <Button type="button" onClick={() => void carregar(1)}>
          Filtrar
        </Button>
      </div>
      {facetas && facetas.tipos_evento.length > 0 && (
        <p className="text-xs text-ink-muted mb-3">
          Facetas:{' '}
          {facetas.tipos_evento
            .slice(0, 5)
            .map((f) => `${f.tipo_evento} (${f.total})`)
            .join(' · ')}
        </p>
      )}
      {erro && (
        <p className="text-sm text-state-error mb-4" role="alert">
          {erro}
        </p>
      )}
      {exportMsg && (
        <p className="text-sm text-ink-muted mb-4" data-testid="aud-export-msg">
          {exportMsg}
        </p>
      )}
      <p className="text-xs text-ink-muted mb-2">
        Página {meta.pagina} de {meta.total_paginas} — {meta.total} eventos
      </p>
      <div className="rounded-lg border border-line-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line-soft text-left">
              <th className="p-3">Quando</th>
              <th className="p-3">Evento</th>
              <th className="p-3">Actor</th>
            </tr>
          </thead>
          <tbody>
            {lista.map((e) => (
              <tr key={e.id} className="border-b border-line-soft" data-testid={`audit-${e.id}`}>
                <td className="p-3 font-mono text-xs">
                  {new Date(e.timestamp).toLocaleString('pt-PT')}
                </td>
                <td className="p-3">{e.tipo_evento}</td>
                <td className="p-3">{e.actor.nome}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2 mt-4">
        <Button
          type="button"
          variant="secondary"
          disabled={meta.pagina <= 1}
          onClick={() => void carregar(meta.pagina - 1)}
        >
          Anterior
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={meta.pagina >= meta.total_paginas}
          onClick={() => void carregar(meta.pagina + 1)}
        >
          Seguinte
        </Button>
      </div>
    </div>
  );
}
