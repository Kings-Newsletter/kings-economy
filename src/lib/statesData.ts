/**
 * Dados por estado para o mapa: desemprego por UF (PNAD Contínua trimestral, tabela 4099)
 * e inflação em 12 meses nas 16 áreas do IPCA (tabela 7060). API de agregados do IBGE.
 */
import { useEffect, useRef, useState } from 'react';
import type { Loadable } from './marketData';

export const UF_BY_CODE: Record<string, string> = {
  '11': 'ro', '12': 'ac', '13': 'am', '14': 'rr', '15': 'pa', '16': 'ap', '17': 'to',
  '21': 'ma', '22': 'pi', '23': 'ce', '24': 'rn', '25': 'pb', '26': 'pe', '27': 'al', '28': 'se', '29': 'ba',
  '31': 'mg', '32': 'es', '33': 'rj', '35': 'sp',
  '41': 'pr', '42': 'sc', '43': 'rs',
  '50': 'ms', '51': 'mt', '52': 'go', '53': 'df',
};

export interface StateValue {
  /** sigla minúscula, igual ao id do mapa */
  uf: string;
  value: number;
  /** Nome a mostrar: o estado (desemprego) ou a área pesquisada (IPCA) */
  label: string;
}

export interface StatesDataset {
  values: StateValue[];
  national: number;
  /** "3º trimestre de 2026" / "outubro de 2026" */
  period: string;
}

const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

type Agregado = Array<{
  resultados: Array<{
    series: Array<{ localidade: { id: string; nome: string; nivel: { id: string } }; serie: Record<string, string> }>;
  }>;
}>;

const get = async (url: string) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as Agregado;
  } finally {
    clearTimeout(timer);
  }
};

const parse = (body: Agregado) => {
  const series = body[0]?.resultados?.[0]?.series ?? [];
  return series.map((s) => {
    const [period, raw] = Object.entries(s.serie)[0] ?? ['', ''];
    return { id: s.localidade.id, name: s.localidade.nome, level: s.localidade.nivel.id, period, value: Number(raw) };
  });
};

const loadUnemployment = async (): Promise<StatesDataset> => {
  const rows = parse(
    await get('https://servicodados.ibge.gov.br/api/v3/agregados/4099/periodos/-1/variaveis/4099?localidades=N1[all]|N3[all]')
  ).filter((r) => Number.isFinite(r.value));
  const national = rows.find((r) => r.level === 'N1');
  const period = rows[0]?.period ?? '';
  return {
    values: rows
      .filter((r) => r.level === 'N3' && UF_BY_CODE[r.id])
      .map((r) => ({ uf: UF_BY_CODE[r.id], value: r.value, label: r.name })),
    national: national?.value ?? NaN,
    period: period ? `${Number(period.slice(4))}º trimestre de ${period.slice(0, 4)}` : '',
  };
};

const loadInflation = async (): Promise<StatesDataset> => {
  const rows = parse(
    await get(
      'https://servicodados.ibge.gov.br/api/v3/agregados/7060/periodos/-1/variaveis/2265?localidades=N1[all]|N7[all]|N6[all]&classificacao=315[7169]'
    )
  ).filter((r) => Number.isFinite(r.value));
  const national = rows.find((r) => r.level === 'N1');
  const period = rows[0]?.period ?? '';
  return {
    values: rows
      .filter((r) => r.level !== 'N1' && UF_BY_CODE[r.id.slice(0, 2)])
      .map((r) => ({ uf: UF_BY_CODE[r.id.slice(0, 2)], value: r.value, label: r.name.replace(/ - [A-Z]{2}$/, '') })),
    national: national?.value ?? NaN,
    period: period ? `${MONTHS[Number(period.slice(4)) - 1]} de ${period.slice(0, 4)}` : '',
  };
};

export type StatesMetric = 'desemprego' | 'inflacao';

export const useStatesData = (metric: StatesMetric): Loadable<StatesDataset> => {
  const [cache, setCache] = useState<Partial<Record<StatesMetric, Loadable<StatesDataset>>>>({});
  const started = useRef(new Set<StatesMetric>());
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (started.current.has(metric)) return;
    started.current.add(metric);
    (metric === 'desemprego' ? loadUnemployment() : loadInflation())
      .then((data) => mounted.current && setCache((c) => ({ ...c, [metric]: { status: 'ok', data } })))
      .catch(() => mounted.current && setCache((c) => ({ ...c, [metric]: { status: 'error' } })));
  }, [metric]);
  return cache[metric] ?? { status: 'loading' };
};
