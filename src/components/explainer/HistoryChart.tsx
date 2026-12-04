import React, { useMemo, useState } from 'react';
import { useWidth } from '../../lib/useWidth';
import { MILESTONES } from '../../data/milestones';
import type { ExplainerChart } from '../../data/explainers';
import { brl, pct } from '../../lib/format';
import { monthName as monthLabel, quarterName, useIbgeQuarterly, useSgsHistory, type MonthPoint } from '../../lib/sgsHistory';
import { CoinLoader } from '../ui/CoinLoader';
import { Skeleton } from '../ui/Skeleton';

const niceTicks = (min: number, max: number, count: number): number[] => {
  const span = Math.max(max - min, 0.0001);
  const raw = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) ticks.push(Number(v.toFixed(6)));
  return ticks;
};

interface Stats {
  last: MonthPoint;
  mean: number;
  min: MonthPoint;
  max: MonthPoint;
}

const stats = (points: MonthPoint[]): Stats => {
  let min = points[0];
  let max = points[0];
  let sum = 0;
  for (const p of points) {
    if (p.value < min.value) min = p;
    if (p.value > max.value) max = p;
    sum += p.value;
  }
  return { last: points[points.length - 1], mean: sum / points.length, min, max };
};

export const HistoryChart: React.FC<{ chart: ExplainerChart }> = ({ chart }) => {
  const sgsData = useSgsHistory(chart.sgs ?? null, chart.years);
  const ibgeData = useIbgeQuarterly(chart.ibge ?? null, chart.years);
  const data = chart.ibge ? ibgeData : sgsData;
  const monthName = chart.ibge ? quarterName : monthLabel;
  const sourceNote = chart.ibge
    ? `IBGE, tabela ${chart.ibge.table} do SIDRA`
    : `Banco Central do Brasil, série SGS ${chart.sgs}`;
  const { ref, width } = useWidth(720);
  const [hover, setHover] = useState<number | null>(null);

  const fmt = (v: number) => (chart.unit === 'brl' ? brl(v, 2) : pct(v, 2, false));
  const fmtTick = (v: number) =>
    chart.unit === 'brl' ? brl(v, v % 1 === 0 ? 0 : 2) : `${v.toLocaleString('pt-BR')}%`;

  const points = data.status === 'ok' ? data.data : null;
  const s = useMemo(() => (points ? stats(points) : null), [points]);

  const compact = width < 560;
  const height = compact ? 230 : 300;
  const pad = { l: compact ? 48 : 60, r: 14, t: 30, b: 30 };
  const plotW = width - pad.l - pad.r;
  const plotH = height - pad.t - pad.b;

  return (
    <figure className="chart explainer-chart">
      {s && (
        <ul className="explainer-stats" aria-label="Resumo da série">
          <li className="is-now">
            <span>Agora ({monthName(s.last.month)})</span>
            <strong>{fmt(s.last.value)}</strong>
          </li>
          <li>
            <span>Média desde {points?.[0]?.month.slice(0, 4)}</span>
            <strong>{fmt(s.mean)}</strong>
          </li>
          <li>
            <span>Mínima ({monthName(s.min.month)})</span>
            <strong>{fmt(s.min.value)}</strong>
          </li>
          <li>
            <span>Máxima ({monthName(s.max.month)})</span>
            <strong>{fmt(s.max.value)}</strong>
          </li>
        </ul>
      )}

      <div ref={ref} className="chart-canvas">
        {data.status === 'loading' && (
          <div className="explainer-chart-loading loading-over" role="status">
            <Skeleton width="100%" height={`${height}px`} radius="var(--raio)" />
            <CoinLoader size={72} />
            <span className="sr-only">Carregando os dados do Banco Central…</span>
          </div>
        )}
        {data.status === 'error' && (
          <p className="explainer-chart-error">
            A fonte oficial ({sourceNote}) não respondeu agora. Tente de novo em alguns minutos.
          </p>
        )}
        {points && s && (() => {
          const values = points.map((p) => p.value);
          if (chart.reference) values.push(chart.reference.value);
          const lo = Math.min(...values);
          const hi = Math.max(...values);
          const margin = (hi - lo) * 0.08 || 1;
          const yMin = chart.unit === 'percent' && lo >= 0 ? Math.max(0, lo - margin) : lo - margin;
          const yMax = hi + margin;
          const x = (i: number) => pad.l + (i / Math.max(points.length - 1, 1)) * plotW;
          const y = (v: number) => pad.t + plotH - ((v - yMin) / (yMax - yMin)) * plotH;
          const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ');
          const area = `${path} L${x(points.length - 1).toFixed(1)} ${pad.t + plotH} L${pad.l} ${pad.t + plotH} Z`;
          const yTicks = niceTicks(yMin, yMax, compact ? 4 : 5);
          const yearStep = compact ? 5 : chart.years > 10 ? 2 : 1;
          const xTicks = points
            .map((p, i) => ({ i, year: Number(p.month.slice(0, 4)), jan: p.month.endsWith(chart.ibge ? '-03' : '-01') }))
            .filter((t) => t.jan && t.year % yearStep === 0);
          const minI = points.indexOf(s.min);
          const maxI = points.indexOf(s.max);
          const lastI = points.length - 1;
          const h = hover !== null ? points[hover] : null;
          // Índice do primeiro ponto no mês (ou depois); -1 se o marco está fora do período.
          const idxOf = (m: string) => {
            if (m < points[0].month || m > points[lastI].month) return -1;
            return points.findIndex((p) => p.month >= m);
          };
          const marks = MILESTONES.map((ms) => ({ ...ms, a: idxOf(ms.from), b: ms.to ? idxOf(ms.to) : -1 })).filter(
            (ms) => ms.a >= 0
          );

          const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
            const box = e.currentTarget.getBoundingClientRect();
            const rel = ((e.clientX - box.left) / box.width) * width;
            const i = Math.round(((rel - pad.l) / plotW) * (points.length - 1));
            setHover(Math.min(points.length - 1, Math.max(0, i)));
          };

          return (
            <svg
              width={width}
              height={height}
              viewBox={`0 0 ${width} ${height}`}
              role="img"
              aria-label={`${chart.label}, de ${monthName(points[0].month)} a ${monthName(s.last.month)}. Último valor ${fmt(s.last.value)}; média do período ${fmt(s.mean)}; mínima de ${fmt(s.min.value)} em ${monthName(s.min.month)}; máxima de ${fmt(s.max.value)} em ${monthName(s.max.month)}.`}
              onPointerMove={onMove}
              onPointerLeave={() => setHover(null)}
            >
              {yTicks.map((v) => (
                <g key={v}>
                  <line x1={pad.l} x2={width - pad.r} y1={y(v)} y2={y(v)} className="chart-grid" />
                  <text x={pad.l - 8} y={y(v)} className="chart-tick" textAnchor="end" dominantBaseline="middle">
                    {fmtTick(v)}
                  </text>
                </g>
              ))}
              {xTicks.map((t) => (
                <text key={t.year} x={x(t.i)} y={height - 8} className="chart-tick" textAnchor="middle">
                  {t.year}
                </text>
              ))}
              <line x1={pad.l} x2={width - pad.r} y1={pad.t + plotH} y2={pad.t + plotH} className="chart-axis" />

              {chart.reference && (
                <g className="explainer-ref">
                  <line x1={pad.l} x2={width - pad.r} y1={y(chart.reference.value)} y2={y(chart.reference.value)} />
                  <text x={width - pad.r} y={y(chart.reference.value) - 6} textAnchor="end">
                    {chart.reference.label}
                  </text>
                </g>
              )}

              {marks.map((ms) => (
                <g key={ms.from} className="chart-milestone">
                  {ms.b > ms.a ? (
                    <rect x={x(ms.a)} y={pad.t} width={x(ms.b) - x(ms.a)} height={plotH} />
                  ) : (
                    <line x1={x(ms.a)} x2={x(ms.a)} y1={pad.t} y2={pad.t + plotH} />
                  )}
                  <text x={ms.b > ms.a ? (x(ms.a) + x(ms.b)) / 2 : x(ms.a)} y={pad.t - 8} textAnchor="middle">
                    {compact ? ms.short : ms.label}
                  </text>
                </g>
              ))}

              <path d={area} className="explainer-area" />
              <path d={path} className="chart-line is-nominal" />

              <circle cx={x(maxI)} cy={y(s.max.value)} r={3.5} className="explainer-mark is-max" />
              <circle cx={x(minI)} cy={y(s.min.value)} r={3.5} className="explainer-mark is-min" />
              <circle cx={x(lastI)} cy={y(s.last.value)} r={5} className="chart-dot is-nominal" />

              {h && hover !== null && (
                <g className="explainer-hover" aria-hidden="true">
                  <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + plotH} />
                  <circle cx={x(hover)} cy={y(h.value)} r={4.5} />
                  <text
                    x={Math.min(Math.max(x(hover), pad.l + 60), width - pad.r - 60)}
                    y={pad.t + 12}
                    textAnchor="middle"
                  >
                    {monthName(h.month)}: {fmt(h.value)}
                  </text>
                </g>
              )}
            </svg>
          );
        })()}
      </div>
      <figcaption>
        {chart.caption} Fonte: {sourceNote}.
        {points && ` Passe o dedo ou o mouse sobre o gráfico para ver cada ${chart.ibge ? 'trimestre' : 'mês'}.`}
      </figcaption>
    </figure>
  );
};
