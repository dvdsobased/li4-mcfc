import { useState } from 'react';
import { Globe2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ESCALAO_SEED_ID, TEMPORADA_SEED_ID } from '@/lib/mcfc-contexto';
import type { McfcContexto } from '@/types/api';

const CAP_GLOBAL = 'org.visao.global';

type ContextSelectorModalProps = {
  open: boolean;
  /** Quando true, impede fechar até confirmar (primeiro login). */
  forced?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/**
 * UI-SHL-03 — Selector de contexto activo.
 */
export function ContextSelectorModal({
  open,
  forced = false,
  onOpenChange,
}: ContextSelectorModalProps) {
  const { sessao, confirmContexto } = useAuth();
  const navigate = useNavigate();
  const [global, setGlobal] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aGuardar, setAGuardar] = useState(false);

  const podeGlobal = sessao?.capabilities.includes(CAP_GLOBAL) ?? false;
  const podeCampo = sessao?.capabilities.includes('campo.evento.listar') ?? false;

  async function handleConfirmar() {
    setErro(null);
    setAGuardar(true);
    const contexto: McfcContexto = {
      temporada_id: TEMPORADA_SEED_ID,
      ...(podeCampo ? { escalao_id: ESCALAO_SEED_ID } : {}),
      ...(global && podeGlobal ? { global: true } : {}),
    };
    try {
      await confirmContexto(contexto);
      onOpenChange?.(false);
      navigate('/inicio', { replace: true });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível definir o contexto.');
    } finally {
      setAGuardar(false);
    }
  }

  const bloquearFechar = forced;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-xl"
        onPointerDownOutside={(e) => bloquearFechar && e.preventDefault()}
        onEscapeKeyDown={(e) => bloquearFechar && e.preventDefault()}
      >
        <DialogHeader>
          <span className="text-stamp text-mcfc-blue-bright">UI-SHL-03</span>
          <DialogTitle>Contexto activo</DialogTitle>
          <DialogDescription>
            O contexto activo filtra listagens e permissões. Será enviado no cabeçalho{' '}
            <code className="font-mono text-[11px] bg-muted px-1.5 py-0.5 rounded">
              X-MCFC-Contexto
            </code>{' '}
            em todos os pedidos.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label>Temporada</Label>
            <p className="text-sm text-ink-body rounded-md border border-line-soft bg-muted/40 px-3 py-2">
              2025/2026 <span className="text-ink-muted">(demonstração)</span>
            </p>
          </div>

          {podeGlobal && (
            <label className="flex items-start gap-3 rounded-lg border border-line-soft bg-mcfc-blue-tint/30 p-4 cursor-pointer">
              <input
                type="checkbox"
                className="mt-1"
                checked={global}
                onChange={(e) => setGlobal(e.target.checked)}
              />
              <span className="flex gap-3">
                <Globe2 className="size-5 text-mcfc-blue shrink-0" />
                <span>
                  <span className="block text-sm font-semibold text-ink-strong">
                    Visão global da instituição
                  </span>
                  <span className="block text-xs text-ink-muted mt-0.5">
                    Inclui todas as áreas e escalões desta temporada.
                  </span>
                </span>
              </span>
            </label>
          )}

          {erro && (
            <p className="text-sm text-state-error" role="alert">
              {erro}
            </p>
          )}
        </div>

        <DialogFooter>
          <Button size="lg" onClick={() => void handleConfirmar()} disabled={aGuardar}>
            {aGuardar ? 'A guardar…' : 'Confirmar contexto'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
