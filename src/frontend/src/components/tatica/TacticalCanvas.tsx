import { useCallback, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export type PayloadTatico = {
  versao_schema: number;
  pecas: Array<{
    id: string;
    tipo_slug: string;
    pos_x: number;
    pos_y: number;
    rotacao?: number;
    label?: string | null;
    cor?: string | null;
  }>;
  setas: Array<{
    id: string;
    tipo_slug: string;
    pontos: Array<{ x: number; y: number }>;
    traco?: string;
  }>;
  anotacoes?: Array<{ id: string; pos_x: number; pos_y: number; texto: string }>;
};

const FIELD_W = 680;
const FIELD_H = 440;

function uid() {
  return crypto.randomUUID();
}

function emptyPayload(): PayloadTatico {
  return { versao_schema: 1, pecas: [], setas: [], anotacoes: [] };
}

function corPeca(slug: string, cor?: string | null) {
  if (cor) return cor;
  if (slug.includes('adversario')) return '#dc2626';
  if (slug === 'bola') return '#f8fafc';
  if (slug === 'cone') return '#f59e0b';
  return '#1e40af';
}

type Props = {
  value?: PayloadTatico;
  onChange?: (p: PayloadTatico) => void;
  tiposPeca?: Array<{ slug: string; nome: string; cor_padrao?: string | null }>;
  tiposSeta?: Array<{ slug: string; nome: string }>;
  readOnly?: boolean;
};

/** Canvas SVG partilhado (esquemas + exercícios) — ADR 13.008 */
export function TacticalCanvas({
  value,
  onChange,
  tiposPeca = [],
  tiposSeta = [],
  readOnly = false,
}: Props) {
  const [payload, setPayload] = useState<PayloadTatico>(value ?? emptyPayload());
  const [ferramenta, setFerramenta] = useState<string>(
    tiposPeca[0]?.slug ?? 'jogador_proprio',
  );
  const [modoSeta, setModoSeta] = useState<string | null>(null);
  const [setaPontos, setSetaPontos] = useState<Array<{ x: number; y: number }>>([]);
  const dragId = useRef<string | null>(null);

  const emit = useCallback(
    (next: PayloadTatico) => {
      setPayload(next);
      onChange?.(next);
    },
    [onChange],
  );

  const toSvg = (pctX: number, pctY: number) => ({
    x: (pctX / 100) * FIELD_W,
    y: (pctY / 100) * FIELD_H,
  });

  const fromSvg = (x: number, y: number) => ({
    x: Math.min(100, Math.max(0, (x / FIELD_W) * 100)),
    y: Math.min(100, Math.max(0, (y / FIELD_H) * 100)),
  });

  const onPointerDownField = (e: React.PointerEvent<SVGSVGElement>) => {
    if (readOnly) return;
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const { x, y } = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    const norm = fromSvg(x, y);

    if (modoSeta) {
      const next = [...setaPontos, norm];
      setSetaPontos(next);
      if (next.length >= 2) {
        emit({
          ...payload,
          setas: [
            ...payload.setas,
            {
              id: uid(),
              tipo_slug: modoSeta,
              pontos: next,
              traco: 'continuo',
            },
          ],
        });
        setSetaPontos([]);
        setModoSeta(null);
      }
      return;
    }

    const peca = {
      id: uid(),
      tipo_slug: ferramenta,
      pos_x: norm.x,
      pos_y: norm.y,
      rotacao: 0,
    };
    emit({ ...payload, pecas: [...payload.pecas, peca] });
  };

  const onPecaPointerDown = (id: string, e: React.PointerEvent) => {
    if (readOnly) return;
    e.stopPropagation();
    dragId.current = id;
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const onPecaPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragId.current || readOnly) return;
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const { x, y } = pt.matrixTransform(svg.getScreenCTM()?.inverse());
    const norm = fromSvg(x, y);
    emit({
      ...payload,
      pecas: payload.pecas.map((p) =>
        p.id === dragId.current
          ? { ...p, pos_x: norm.x, pos_y: norm.y }
          : p,
      ),
    });
  };

  const onPointerUp = () => {
    dragId.current = null;
  };

  return (
    <div className="flex flex-col gap-3" data-testid="tactical-canvas">
      {!readOnly && (
        <div className="flex flex-wrap gap-2">
          {tiposPeca.map((t) => (
            <button
              key={t.slug}
              type="button"
              data-testid={`palette-${t.slug}`}
              className={cn(
                'rounded-md border px-2 py-1 text-xs',
                ferramenta === t.slug && !modoSeta
                  ? 'border-mcfc-blue bg-mcfc-blue/10'
                  : 'border-line-soft',
              )}
              onClick={() => {
                setFerramenta(t.slug);
                setModoSeta(null);
                setSetaPontos([]);
              }}
            >
              {t.nome}
            </button>
          ))}
          {tiposSeta.map((t) => (
            <button
              key={t.slug}
              type="button"
              className={cn(
                'rounded-md border px-2 py-1 text-xs',
                modoSeta === t.slug ? 'border-mcfc-green bg-mcfc-green/10' : 'border-line-soft',
              )}
              onClick={() => {
                setModoSeta(t.slug);
                setSetaPontos([]);
              }}
            >
              ↗ {t.nome}
            </button>
          ))}
        </div>
      )}
      <svg
        viewBox={`0 0 ${FIELD_W} ${FIELD_H}`}
        className="w-full max-w-3xl rounded-lg border border-line-soft bg-[#2d5a27] touch-none"
        onPointerDown={onPointerDownField}
        onPointerMove={onPecaPointerMove}
        onPointerUp={onPointerUp}
        role="img"
        aria-label="Campo de futebol"
      >
        <rect width={FIELD_W} height={FIELD_H} fill="#2d5a27" />
        <rect
          x={FIELD_W * 0.2}
          y={FIELD_H * 0.15}
          width={FIELD_W * 0.6}
          height={FIELD_H * 0.7}
          fill="none"
          stroke="#ffffff55"
          strokeWidth={2}
        />
        <line
          x1={FIELD_W / 2}
          y1={0}
          x2={FIELD_W / 2}
          y2={FIELD_H}
          stroke="#ffffff55"
          strokeWidth={2}
        />
        {payload.setas.map((s) => {
          if (s.pontos.length < 2) return null;
          const a = toSvg(s.pontos[0].x, s.pontos[0].y);
          const b = toSvg(s.pontos[1].x, s.pontos[1].y);
          return (
            <line
              key={s.id}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#fbbf24"
              strokeWidth={3}
              strokeDasharray={s.traco === 'tracejado' ? '8 6' : undefined}
            />
          );
        })}
        {setaPontos.map((p, i) => {
          const { x, y } = toSvg(p.x, p.y);
          return <circle key={i} cx={x} cy={y} r={5} fill="#fbbf24" />;
        })}
        {payload.pecas.map((p) => {
          const { x, y } = toSvg(p.pos_x, p.pos_y);
          const r = p.tipo_slug === 'bola' ? 8 : 14;
          return (
            <g
              key={p.id}
              data-testid={`peca-${p.id}`}
              onPointerDown={(e) => onPecaPointerDown(p.id, e)}
              style={{ cursor: readOnly ? 'default' : 'grab' }}
            >
              <circle
                cx={x}
                cy={y}
                r={r}
                fill={corPeca(p.tipo_slug, p.cor)}
                stroke="#fff"
                strokeWidth={2}
              />
              {p.label && (
                <text x={x} y={y + 4} textAnchor="middle" fill="#fff" fontSize={10}>
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export { emptyPayload };
