import { PageHeader } from '@/components/shell/PageHeader';

/** UI-ORG transições — partilhada Onda 17/18 */
export default function Transicoes() {
  return (
    <div className="max-w-2xl" data-testid="transicoes-pagina">
      <PageHeader
        eyebrow="Admin · Transições"
        title="Transição de época"
        description="Use a API POST /campo/transicoes com dry_run antes de executar (RF-OPC-10). Interface completa na Onda 18."
      />
      <p className="text-sm text-ink-muted mt-4">
        Demo académica: transições validadas via MCFC-T-INT-OPC-05.
      </p>
    </div>
  );
}
