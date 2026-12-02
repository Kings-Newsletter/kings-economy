/**
 * Contexto histórico dos indicadores: "esse número é alto ou baixo?".
 * Usa as mesmas séries mensais dos gráficos dos explicadores (mesmo cache no navegador).
 */
import type { IndicatorId } from './officialData';
import type { MonthPoint } from './sgsHistory';

export interface IndicatorContextConfig {
  sgs: number;
  years: number;
  /** Nome da série usada no contexto, que pode diferir da leitura do painel. */
  seriesLabel: string;
  unit: 'percent' | 'brl';
  /** Concordância: "a Selic está alta" / "o dólar está alto". */
  gender: 'f' | 'm';
  short: string;
  explainer: string | null;
}

export const INDICATOR_CONTEXT: Partial<Record<IndicatorId, IndicatorContextConfig>> = {
  selic: { sgs: 4189, years: 20, seriesLabel: 'Selic efetiva, média do mês', unit: 'percent', gender: 'f', short: 'Selic', explainer: 'selic' },
  ipca: { sgs: 13522, years: 20, seriesLabel: 'IPCA acumulado em 12 meses', unit: 'percent', gender: 'm', short: 'IPCA', explainer: 'inflacao-pessoal' },
  ptax: { sgs: 3698, years: 20, seriesLabel: 'dólar comercial, média do mês', unit: 'brl', gender: 'm', short: 'dólar', explainer: 'dolar' },
  pnad: { sgs: 24369, years: 20, seriesLabel: 'taxa de desocupação (PNAD Contínua)', unit: 'percent', gender: 'm', short: 'desemprego', explainer: 'desemprego' },
};

/** Explicador de cada indicador do painel (inclusive os que não têm contexto histórico). */
export const INDICATOR_EXPLAINER: Partial<Record<IndicatorId, string>> = {
  selic: 'selic',
  ipca: 'inflacao-pessoal',
  ptax: 'dolar',
  pnad: 'desemprego',
  pib: 'pib',
};

export interface HistoricalPosition {
  latest: MonthPoint;
  first: MonthPoint;
  mean: number;
  min: MonthPoint;
  max: MonthPoint;
  /** Fração dos meses com valor menor que o atual (0 a 1). */
  below: number;
  /** Fração dos meses com valor maior que o atual (0 a 1). */
  above: number;
}

export const position = (points: MonthPoint[]): HistoricalPosition => {
  const latest = points[points.length - 1];
  let min = points[0];
  let max = points[0];
  let sum = 0;
  let lower = 0;
  let higher = 0;
  for (const p of points) {
    if (p.value < min.value) min = p;
    if (p.value > max.value) max = p;
    if (p.value < latest.value) lower += 1;
    if (p.value > latest.value) higher += 1;
    sum += p.value;
  }
  return { latest, first: points[0], mean: sum / points.length, min, max, below: lower / points.length, above: higher / points.length };
};

/** "alta", "baixo", "no meio do caminho": leitura em uma palavra, pela posição no histórico. */
export const levelWord = (pos: HistoricalPosition, gender: 'f' | 'm') => {
  if (pos.below >= 0.75) return gender === 'f' ? 'alta' : 'alto';
  if (pos.above >= 0.75) return gender === 'f' ? 'baixa' : 'baixo';
  return 'no meio do caminho';
};

/** "maior que em 85% dos meses desde 2006" */
export const rankPhrase = (pos: HistoricalPosition) => {
  const since = pos.first.month.slice(0, 4);
  return pos.below >= pos.above
    ? `maior que em ${Math.round(pos.below * 100)}% dos meses desde ${since}`
    : `menor que em ${Math.round(pos.above * 100)}% dos meses desde ${since}`;
};
