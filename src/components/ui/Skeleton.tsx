import React from 'react';

type Size = number | string;
const toCss = (v?: Size) => (typeof v === 'number' ? `${v}px` : v);

/** Bloco cinza com brilho que ocupa o lugar de um conteúdo ainda carregando. Decorativo. */
export const Skeleton: React.FC<{
  width?: Size;
  height?: Size;
  radius?: Size;
  className?: string;
  style?: React.CSSProperties;
}> = ({ width, height, radius, className = '', style }) => (
  <span
    className={`skeleton ${className}`}
    aria-hidden="true"
    style={{ width: toCss(width), height: toCss(height), borderRadius: toCss(radius), ...style }}
  />
);

/** Linhas de texto simuladas; a última fica mais curta, como um parágrafo de verdade. */
export const SkeletonText: React.FC<{ lines?: number; lastWidth?: string; className?: string }> = ({
  lines = 3,
  lastWidth = '60%',
  className = '',
}) => (
  <span className={`skeleton-text ${className}`} aria-hidden="true">
    {Array.from({ length: lines }, (_, i) => (
      <span key={i} className="skeleton skeleton-line" style={i === lines - 1 && lines > 1 ? { width: lastWidth } : undefined} />
    ))}
  </span>
);

/**
 * Velas do pregão (coordenadas do campo 120×72, y menor = preço maior): abertura,
 * fechamento, máxima e mínima. Alta, baixa, alta e a última em dourado, a vela do logo.
 */
const CANDLES = [
  { x: 22, open: 48, close: 40, high: 36, low: 52, tone: 'is-up' },
  { x: 46, open: 40, close: 46, high: 36, low: 50, tone: 'is-down' },
  { x: 70, open: 46, close: 30, high: 26, low: 49, tone: 'is-up' },
  { x: 94, open: 30, close: 16, high: 10, low: 34, tone: 'is-gold' },
] as const;
const DUR = '3.2s';
const keys = (...t: number[]) => t.join(';');

/** Uma vela que nasce no seu momento do ciclo: o pavio estica e o corpo passa do ponto antes de assentar. */
function AnimatedCandle({ c, i }: { c: (typeof CANDLES)[number]; i: number }) {
  const s = +(0.04 + i * 0.19).toFixed(2);
  const e = +(s + 0.15).toFixed(2);
  const up = c.close < c.open;
  const size = Math.abs(c.open - c.close);
  const y = up ? [c.open, c.open, c.close - 4, c.close, c.close] : [c.open, c.open, c.open, c.open, c.open];
  const h = [0, 0, size + 4, size, size];
  const bodyTimes = keys(0, s, +(e - 0.05).toFixed(2), e, 1);
  const wickTimes = keys(0, s, e, 1);
  const anim = { dur: DUR, repeatCount: 'indefinite' } as const;
  return (
    <g className={`market-loader-candle ${c.tone}`}>
      <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={keys(0, s, +(s + 0.01).toFixed(2), 0.86, 0.96, 1)} {...anim} />
      <line x1={c.x} x2={c.x} y1={c.open} y2={c.open}>
        <animate attributeName="y1" values={keys(c.open, c.open, c.high, c.high)} keyTimes={wickTimes} {...anim} />
        <animate attributeName="y2" values={keys(c.open, c.open, c.low, c.low)} keyTimes={wickTimes} {...anim} />
      </line>
      <rect x={c.x - 6} y={c.open} width="12" height="0" rx="1.5">
        <animate attributeName="y" values={keys(...y)} keyTimes={bodyTimes} {...anim} />
        <animate attributeName="height" values={keys(...h)} keyTimes={bodyTimes} {...anim} />
      </rect>
    </g>
  );
}

function Grid() {
  return (
    <>
      {[16, 36, 56].map((y) => (
        <line key={y} className="market-loader-grid" x1="4" x2="116" y1={y} y2={y} />
      ))}
    </>
  );
}

/**
 * Carregamento com cara de mercado: um pregão em miniatura. Quatro velas nascem uma a
 * uma (alta, baixa, alta e a dourada), somem e o pregão recomeça, em 3,2 s.
 * A animação é SMIL; com "reduzir movimento" o CSS mostra o gráfico parado.
 */
export const MarketLoader: React.FC<{ size?: number; label?: string; caption?: string; className?: string }> = ({
  size = 64,
  label,
  caption,
  className = '',
}) => {
  const height = Math.round(size * 0.6);
  return (
    <span className={`market-loader ${className}`} role={label || caption ? 'status' : undefined}>
      <svg className="market-loader-chart is-anim" viewBox="0 0 120 72" width={size} height={height} aria-hidden="true" focusable="false">
        <Grid />
        {CANDLES.map((c, i) => (
          <AnimatedCandle key={c.x} c={c} i={i} />
        ))}
      </svg>
      <svg className="market-loader-chart is-still" viewBox="0 0 120 72" width={size} height={height} aria-hidden="true" focusable="false">
        <Grid />
        {CANDLES.map((c) => (
          <g key={c.x} className={`market-loader-candle ${c.tone}`}>
            <line x1={c.x} x2={c.x} y1={c.high} y2={c.low} />
            <rect x={c.x - 6} y={Math.min(c.open, c.close)} width="12" height={Math.abs(c.open - c.close)} rx="1.5" />
          </g>
        ))}
      </svg>
      {caption && <span className="market-loader-caption">{caption}</span>}
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
};
