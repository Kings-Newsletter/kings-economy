/**
 * Histórico longo de uma série mensal do SGS (Banco Central), para os gráficos dos
 * explicadores. Busca no navegador, como os indicadores da página inicial, e guarda o
 * resultado por 12 horas: séries mensais mudam no máximo uma vez por mês.
 */

import { useEffect, useState } from 'react';
import type { Loadable } from './marketData';

export interface MonthPoint {
  /** 'aaaa-mm' */
  month: string;
  value: number;
}

const TTL_MS = 12 * 60 * 60 * 1000;
const key = (code: number, years: number) => `ke-sgs-${code}-${years}-v1`;

const pad = (n: number) => String(n).padStart(2, '0');

const fetchSeries = async (code: number, years: number): Promise<MonthPoint[]> => {
  const end = new Date();
  const start = new Date(end.getFullYear() - years, end.getMonth(), 1);
  const params = new URLSearchParams({
    formato: 'json',
    dataInicial: `01/${pad(start.getMonth() + 1)}/${start.getFullYear()}`,
    dataFinal: `${pad(end.getDate())}/${pad(end.getMonth() + 1)}/${end.getFullYear()}`,
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${code}/dados?${params}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = (await res.json()) as Array<{ data: string; valor: string }>;
    const points = rows
      .map((r) => {
        const [, m, y] = (r?.data ?? '').split('/');
        return { month: `${y}-${m}`, value: Number(r?.valor) };
      })
      .filter((p) => /^\d{4}-\d{2}$/.test(p.month) && Number.isFinite(p.value));
    if (points.length < 2) throw new Error('Série vazia');
    return points;
  } finally {
    clearTimeout(timer);
  }
};

const readCache = (k: string): MonthPoint[] | null => {
  try {
    const raw = localStorage.getItem(k);
    if (!raw) return null;
    const { savedAt, data } = JSON.parse(raw) as { savedAt: number; data: MonthPoint[] };
    return Date.now() - savedAt < TTL_MS && Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
};

const writeCache = (k: string, data: MonthPoint[]) => {
  try {
    localStorage.setItem(k, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    /* sem espaço ou sem armazenamento: busca de novo na próxima visita */
  }
};

/** `code` nulo não busca nada (componente sem série associada). */
export const useSgsHistory = (code: number | null, years: number): Loadable<MonthPoint[]> => {
  const [state, setState] = useState<Loadable<MonthPoint[]>>({ status: 'loading' });
  useEffect(() => {
    if (!code) return;
    let alive = true;
    const k = key(code, years);
    const cached = readCache(k);
    if (cached) {
      setState({ status: 'ok', data: cached });
      return;
    }
    setState({ status: 'loading' });
    fetchSeries(code, years)
      .then((data) => {
        writeCache(k, data);
        if (alive) setState({ status: 'ok', data });
      })
      .catch(() => alive && setState({ status: 'error' }));
    return () => {
      alive = false;
    };
  }, [code, years]);
  return state;
};

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** '2026-10' → 'out/2026' */
export const monthName = (month: string) => {
  const [y, m] = month.split('-');
  return `${MONTHS[Number(m) - 1]}/${y}`;
};
