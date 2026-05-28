import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { backupsEstadoGet } from '@/features/organizacao/api';
import { ApiClientError } from '@/lib/api-client';

/** UI-AUD-04 — estado backups (ADR 13.003). */
export default function Backups() {
  const [estado, setEstado] = useState<Awaited<
    ReturnType<typeof backupsEstadoGet>
  >['dados'] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    void backupsEstadoGet()
      .then((res) => setEstado(res.dados))
      .catch((e) =>
        setErro(e instanceof ApiClientError ? e.message : 'Erro ao carregar backups.'),
      );
  }, []);

  const mb =
    estado?.ultimo_backup?.tamanho_bytes != null
      ? (estado.ultimo_backup.tamanho_bytes / (1024 * 1024)).toFixed(1)
      : '—';

  return (
    <div className="max-w-lg">
      <PageHeader
        eyebrow="UI-AUD-04"
        title="Estado dos backups"
        description="RF-AUD-08 — metadados do sidecar local (manifesto JSON)."
      />
      {erro && (
        <p className="text-sm text-state-error mb-4" role="alert">
          {erro}
        </p>
      )}
      {estado && (
        <div
          className="rounded-lg border border-line-soft p-4 space-y-3 text-sm"
          data-testid="backups-estado"
        >
          <div>
            <span className="text-ink-muted">Último backup</span>
            <p className="font-medium">
              {estado.ultimo_backup?.estado ?? 'indisponível'} —{' '}
              {estado.ultimo_backup?.concluido_em
                ? new Date(estado.ultimo_backup.concluido_em).toLocaleString('pt-PT')
                : '—'}
            </p>
            <p className="text-xs text-ink-muted">{mb} MB agregados</p>
          </div>
          <div>
            <span className="text-ink-muted">Próximo agendado</span>
            <p>{estado.proximo_agendado ?? '—'}</p>
          </div>
          {estado.nota_academica && (
            <p className="text-xs text-ink-muted border-t border-line-soft pt-3">
              {estado.nota_academica}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
