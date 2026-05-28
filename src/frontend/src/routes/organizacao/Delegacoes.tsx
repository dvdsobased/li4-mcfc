import { PageHeader } from '@/components/shell/PageHeader';

/** UI-ORG-04 — delegações (MVP: listagem na onda 18 via API futura). */
export default function Delegacoes() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="UI-ORG-04"
        title="Delegações"
        description="Gestão de delegações temporárias (RF-ORG-11). Endpoints POST /organizacao/delegacoes previstos na onda seguinte."
      />
      <p className="text-sm text-ink-muted">
        O núcleo ORG desta onda cobre atribuições, visão global e temporadas. As delegações
        activam-se via seed e PolicyService.
      </p>
    </div>
  );
}
