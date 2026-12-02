/**
 * "Saiu o dado: o que significa". Busca o resultado mais recente de IPCA, PIB, desemprego e
 * Copom nas fontes oficiais e escreve a explicação a partir dos próprios números.
 *
 * Regras: só comparações factuais (acelerou, ficou dentro da meta, quem puxou); nenhuma
 * previsão, nenhuma opinião. Se uma fonte falhar, aquele cartão some e os outros seguem.
 *
 * Fontes (todas aceitam chamadas do navegador):
 * - IBGE, API de agregados: IPCA (tabela 7060) e PIB (tabela 5932)
 * - IBGE, API de calendário: data de cada divulgação
 * - Banco Central, SGS: desemprego (24369) e meta da Selic (432)
 */
import { useEffect, useState } from 'react';
import { COPOM_MEETINGS, IBGE_ALIASES } from '../data/agenda';
import type { AgendaKind } from '../data/agenda';
import { dateLabel, todayIso, type AgendaEvent } from './agenda';
import type { Loadable } from './marketData';

export interface Release {
  kind: AgendaKind;
  /** Rótulo do período: "outubro de 2026", "2º trimestre de 2026"… */
  period: string;
  headline: string;
  headlineNote: string;
  sentences: string[];
  /** aaaa-mm-dd da divulgação, quando conhecida */
  releasedOn: string | null;
  source: string;
}

const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];
const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

const num = (v: number, digits = 2) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const pctS = (v: number, digits = 2) => `${num(v, digits)}%`;
/** "+0,5%" / "−0,3%" */
const signed = (v: number, digits = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${num(Math.abs(v), digits)}%`;
const pad = (n: number) => String(n).padStart(2, '0');

const getJson = async <T>(url: string): Promise<T> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
};

type Agregado = Array<{
  id: string;
  resultados: Array<{
    classificacoes: Array<{ categoria: Record<string, string> }>;
    series: Array<{ serie: Record<string, string> }>;
  }>;
}>;

/** { variável: { categoria: { período: valor } } } */
const flatten = (body: Agregado) => {
  const out: Record<string, Record<string, { name: string; serie: Record<string, number> }>> = {};
  for (const v of body) {
    out[v.id] = {};
    for (const r of v.resultados) {
      const [catId, catName] = Object.entries(r.classificacoes[0]?.categoria ?? {})[0] ?? ['', ''];
      const serie: Record<string, number> = {};
      for (const [p, raw] of Object.entries(r.series[0]?.serie ?? {})) {
        const n = Number(raw);
        if (Number.isFinite(n)) serie[p] = n;
      }
      out[v.id][catId] = { name: catName.replace(/^\d+\./, '').replace(/ - total$/i, '').trim(), serie };
    }
  }
  return out;
};

interface CalendarItem {
  data_divulgacao: string;
  mes_referencia_inicio: number;
  ano_referencia_inicio: number;
}

/** Data (aaaa-mm-dd) da divulgação já ocorrida cuja referência é mês/ano dados. */
const releaseDate = async (kind: Exclude<AgendaKind, 'copom'>, month: number, year: number) => {
  try {
    const body = await getJson<{ items?: CalendarItem[] }>(
      `https://servicodados.ibge.gov.br/api/v3/calendario/${IBGE_ALIASES[kind]}?qtd=8`
    );
    const today = todayIso();
    const item = (body.items ?? []).find((i) => i.mes_referencia_inicio === month && i.ano_referencia_inicio === year);
    if (!item) return null;
    const [d, m, y] = item.data_divulgacao.slice(0, 10).split('/');
    const iso = `${y}-${m}-${d}`;
    return iso <= today ? iso : null;
  } catch {
    return null;
  }
};

const IPCA_GROUPS = '7169,7170,7445,7486,7558,7625,7660,7712,7766,7786';

const loadIpca = async (): Promise<Release & { yearly: number }> => {
  const body = await getJson<Agregado>(
    `https://servicodados.ibge.gov.br/api/v3/agregados/7060/periodos/-2/variaveis/63|66|2265?localidades=N1[all]&classificacao=315[${IPCA_GROUPS}]`
  );
  const f = flatten(body);
  const periods = Object.keys(f['63']['7169'].serie).sort();
  const [prevP, curP] = periods.slice(-2);
  const cur = f['63']['7169'].serie[curP];
  const prev = f['63']['7169'].serie[prevP];
  const yearly = f['2265']['7169'].serie[curP];
  const month = Number(curP.slice(4));
  const year = Number(curP.slice(0, 4));
  const prevMonth = MONTHS[Number(prevP.slice(4)) - 1];

  const groups = Object.entries(f['63'])
    .filter(([id]) => id !== '7169')
    .map(([id, g]) => ({
      name: g.name,
      change: g.serie[curP],
      contribution: (g.serie[curP] * (f['66'][id]?.serie[curP] ?? 0)) / 100,
    }))
    .filter((g) => Number.isFinite(g.contribution));
  const up = [...groups].sort((a, b) => b.contribution - a.contribution)[0];
  const down = [...groups].sort((a, b) => a.contribution - b.contribution)[0];

  const s: string[] = [];
  if (cur < 0) s.push(`Os preços caíram ${pctS(Math.abs(cur))} em ${MONTHS[month - 1]}: deflação no mês. Em ${prevMonth}, a variação tinha sido de ${pctS(prev)}.`);
  else {
    const pace = cur > prev ? 'acelerando em relação a' : cur < prev ? 'desacelerando em relação a' : 'no mesmo ritmo de';
    s.push(`Os preços subiram ${pctS(cur)} em ${MONTHS[month - 1]}, ${pace} ${prevMonth} (${pctS(prev)}).`);
  }
  const band = yearly > 4.5 ? 'acima do teto da meta, de 4,5%' : yearly < 1.5 ? 'abaixo do piso da meta, de 1,5%' : 'dentro do intervalo da meta, de 1,5% a 4,5%';
  s.push(`Em 12 meses, a inflação está em ${pctS(yearly)}, ${band}.`);
  if (up && up.contribution > 0) {
    const tail = down && down.contribution < 0 ? `; para baixo, ${down.name.toLowerCase()} (${signed(down.change, 2)})` : '';
    s.push(`Quem mais pesou para cima foi ${up.name.toLowerCase()} (${signed(up.change, 2)} no mês)${tail}.`);
  }

  return {
    kind: 'ipca',
    period: `${MONTHS[month - 1]} de ${year}`,
    headline: pctS(cur),
    headlineNote: `no mês · ${pctS(yearly)} em 12 meses`,
    sentences: s,
    releasedOn: await releaseDate('ipca', month, year),
    source: 'IBGE',
    yearly,
  };
};

const PIB_PARTS = '90687,90691,90696,90707,93404';

const loadPib = async (): Promise<Release> => {
  const body = await getJson<Agregado>(
    `https://servicodados.ibge.gov.br/api/v3/agregados/5932/periodos/-2/variaveis/6564|6561?localidades=N1[all]&classificacao=11255[${PIB_PARTS}]`
  );
  const f = flatten(body);
  const periods = Object.keys(f['6564']['90707'].serie).sort();
  const [prevP, curP] = periods.slice(-2);
  const qoq = f['6564']['90707'].serie[curP];
  const prevQoq = f['6564']['90707'].serie[prevP];
  const yoy = f['6561']['90707'].serie[curP];
  const q = Number(curP.slice(4));
  const year = Number(curP.slice(0, 4));
  const pq = Number(prevP.slice(4));

  const verb = qoq > 0 ? 'cresceu' : qoq < 0 ? 'encolheu' : 'ficou estável';
  const s: string[] = [];
  s.push(
    `A economia ${verb}${qoq !== 0 ? ` ${pctS(Math.abs(qoq), 1)}` : ''} no ${q}º trimestre de ${year} em relação ao trimestre anterior, já descontados os efeitos da época do ano. No ${pq}º trimestre, a variação tinha sido de ${signed(prevQoq)}.`
  );
  s.push(`Na comparação com o mesmo trimestre de ${year - 1}, a variação foi de ${signed(yoy)}.`);
  const sectors = ['90687', '90691', '90696']
    .map((id) => ({ name: f['6564'][id]?.name ?? '', v: f['6564'][id]?.serie[curP] }))
    .filter((x) => x.name && Number.isFinite(x.v));
  if (sectors.length === 3) {
    const best = [...sectors].sort((a, b) => b.v - a.v)[0];
    const worst = [...sectors].sort((a, b) => a.v - b.v)[0];
    s.push(`Pela produção, o destaque foi ${best.name.toLowerCase()} (${signed(best.v)}); o setor mais fraco foi ${worst.name.toLowerCase()} (${signed(worst.v)}).`);
  }
  const fam = f['6564']['93404']?.serie[curP];
  if (Number.isFinite(fam)) s.push(`O consumo das famílias variou ${signed(fam)} no trimestre.`);
  if (qoq < 0 && prevQoq < 0) s.push('São dois trimestres seguidos de queda, o que se costuma chamar de recessão técnica.');

  return {
    kind: 'pib',
    period: `${q}º trimestre de ${year}`,
    headline: signed(qoq),
    headlineNote: `sobre o ${pq}º trimestre · ${signed(yoy)} sobre um ano antes`,
    sentences: s,
    releasedOn: await releaseDate('pib', (q - 1) * 3 + 1, year),
    source: 'IBGE',
  };
};

const sgs = async (code: number, from: Date) => {
  const params = new URLSearchParams({
    formato: 'json',
    dataInicial: `${pad(from.getDate())}/${pad(from.getMonth() + 1)}/${from.getFullYear()}`,
  });
  const rows = await getJson<Array<{ data: string; valor: string }>>(
    `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${code}/dados?${params}`
  );
  return rows
    .map((r) => {
      const [d, m, y] = r.data.split('/');
      return { date: `${y}-${m}-${d}`, value: Number(r.valor) };
    })
    .filter((p) => Number.isFinite(p.value));
};

const loadPnad = async (): Promise<Release> => {
  const now = new Date();
  const rows = await sgs(24369, new Date(now.getFullYear() - 2, now.getMonth(), 1));
  const last = rows[rows.length - 1];
  const at = (monthsBack: number) => rows[rows.length - 1 - monthsBack];
  const threeBefore = at(3);
  const yearBefore = at(12);
  const m = Number(last.date.slice(5, 7));
  const y = Number(last.date.slice(0, 4));
  const start = (m + 9) % 12; // mês inicial do trimestre móvel (0 = jan)
  const window = `${MONTHS_SHORT[start]}–${MONTHS_SHORT[m - 1]}/${y}`;
  const name = (p: { date: string }) => `${MONTHS[Number(p.date.slice(5, 7)) - 1]} de ${p.date.slice(0, 4)}`;

  const s: string[] = [];
  s.push(`A taxa de desemprego ficou em ${pctS(last.value, 1)} no trimestre encerrado em ${MONTHS[m - 1]} (${window}).`);
  if (threeBefore && yearBefore) {
    const comp = (a: number, b: number) => (a < b ? 'menor que a' : a > b ? 'maior que a' : 'igual à');
    s.push(
      `É ${comp(last.value, threeBefore.value)} do trimestre anterior sem sobreposição (até ${name(threeBefore)}: ${pctS(threeBefore.value, 1)}) e ${comp(last.value, yearBefore.value)} de um ano antes (${pctS(yearBefore.value, 1)}).`
    );
  }
  s.push('Lembre que a taxa também cai quando pessoas desistem de procurar trabalho; o número de ocupados ajuda a separar uma coisa da outra.');

  return {
    kind: 'pnad',
    period: `trimestre até ${MONTHS[m - 1]} de ${y}`,
    headline: pctS(last.value, 1),
    headlineNote: `trimestre ${window}`,
    sentences: s,
    releasedOn: await releaseDate('pnad', m, y),
    source: 'IBGE (via Banco Central)',
  };
};

const loadCopom = async (ipca12m: number | null): Promise<Release> => {
  const today = todayIso();
  // Última reunião já encerrada antes de hoje: a decisão sai na noite do segundo dia.
  const past = COPOM_MEETINGS.filter((m) => m.end < today);
  const next = COPOM_MEETINGS.find((m) => m.end >= today);
  if (past.length === 0) throw new Error('Sem reunião anterior no calendário');
  const oldest = past[Math.max(0, past.length - 2)];
  const start = new Date(`${oldest.start}T12:00:00`);
  start.setDate(start.getDate() - 20);
  const rows = (await sgs(432, start)).filter((r) => r.date <= today);
  // A nova meta entra na série no dia seguinte à decisão. Se a última reunião ainda não
  // aparece, usa a anterior (a agenda mostra a última como "aguardando o número").
  const found = [past[past.length - 1], past[past.length - 2]]
    .filter(Boolean)
    .map((m) => ({
      meeting: m,
      before: [...rows].reverse().find((r) => r.date <= m.start),
      after: rows.find((r) => r.date > m.end),
    }))
    .find((x) => x.before && x.after);
  if (!found || !found.before || !found.after) throw new Error('Série da Selic incompleta');
  const { meeting, before, after } = found;
  const diff = Math.round((after.value - before.value) * 100) / 100;
  const ev: AgendaEvent = { kind: 'copom', date: meeting.start, end: meeting.end, title: '' };

  const s: string[] = [];
  if (diff === 0) s.push(`Na reunião de ${dateLabel(ev)}, o Copom manteve a Selic em ${pctS(after.value)} ao ano.`);
  else
    s.push(
      `Na reunião de ${dateLabel(ev)}, o Copom ${diff > 0 ? 'subiu' : 'cortou'} a Selic em ${num(Math.abs(diff))} ponto${Math.abs(diff) >= 2 ? 's' : ''}, de ${pctS(before.value)} para ${pctS(after.value)} ao ano.`
    );
  if (ipca12m !== null)
    s.push(`Com a inflação de 12 meses em ${pctS(ipca12m)}, o juro real fica perto de ${pctS(after.value - ipca12m, 1)} ao ano: quanto mais alto, mais o crédito caro freia a economia.`);
  if (next) s.push(`A próxima reunião é em ${dateLabel({ kind: 'copom', date: next.start, end: next.end, title: '' })}.`);

  return {
    kind: 'copom',
    period: `reunião de ${dateLabel(ev)}`,
    headline: pctS(after.value),
    headlineNote: diff === 0 ? 'Selic mantida' : `Selic ${diff > 0 ? 'subiu' : 'caiu'} ${num(Math.abs(diff))} ponto${Math.abs(diff) >= 2 ? 's' : ''}`,
    sentences: s,
    releasedOn: meeting.end,
    source: 'Banco Central',
  };
};

export type ReleasesState = Record<AgendaKind, Loadable<Release>>;

const CACHE_KEY = 'ke-releases-v1';
const TTL_MS = 60 * 60 * 1000;

const readCache = (): Partial<Record<AgendaKind, Release>> => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const { savedAt, data } = JSON.parse(raw) as { savedAt: number; data: Partial<Record<AgendaKind, Release>> };
    return Date.now() - savedAt < TTL_MS && data ? data : {};
  } catch {
    return {};
  }
};

const writeCache = (data: Partial<Record<AgendaKind, Release>>) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data }));
  } catch {
    /* sem armazenamento */
  }
};

const LOADING: ReleasesState = {
  ipca: { status: 'loading' },
  pib: { status: 'loading' },
  pnad: { status: 'loading' },
  copom: { status: 'loading' },
};

// Estado compartilhado: "Saiu o dado", a agenda e os explicadores usam a mesma busca, e
// quando a agenda pede uma nova consulta (dia de divulgação), todos atualizam juntos.
let shared: ReleasesState = LOADING;
let inFlight: Promise<void> | null = null;
let started = false;
const listeners = new Set<(s: ReleasesState) => void>();
const emit = (next: ReleasesState) => {
  shared = next;
  listeners.forEach((l) => l(shared));
};

const fetchAll = (): Promise<void> => {
  if (inFlight) return inFlight;
  const done: Partial<Record<AgendaKind, Release>> = {};
  const set = (kind: AgendaKind, value: Loadable<Release>) => {
    if (value.status === 'ok') done[kind] = value.data;
    // Numa nova consulta, um erro não apaga o resultado que já estava na tela.
    if (value.status === 'error' && shared[kind].status === 'ok') return;
    emit({ ...shared, [kind]: value });
  };
  const ipcaP = loadIpca().then(
    (r) => {
      set('ipca', { status: 'ok', data: r });
      return r.yearly as number | null;
    },
    () => {
      set('ipca', { status: 'error' });
      return null;
    }
  );
  const others = [
    loadPib().then((r) => set('pib', { status: 'ok', data: r }), () => set('pib', { status: 'error' })),
    loadPnad().then((r) => set('pnad', { status: 'ok', data: r }), () => set('pnad', { status: 'error' })),
    ipcaP.then((y) => loadCopom(y)).then((r) => set('copom', { status: 'ok', data: r }), () => set('copom', { status: 'error' })),
  ];
  inFlight = Promise.all([ipcaP, ...others]).then(() => {
    if (done.ipca && done.pib && done.pnad && done.copom) writeCache(done);
    inFlight = null;
  });
  return inFlight;
};

const start = () => {
  if (started) return;
  started = true;
  const cached = readCache();
  if (cached.ipca && cached.pib && cached.pnad && cached.copom) {
    emit({
      ipca: { status: 'ok', data: cached.ipca },
      pib: { status: 'ok', data: cached.pib },
      pnad: { status: 'ok', data: cached.pnad },
      copom: { status: 'ok', data: cached.copom },
    });
    return;
  }
  void fetchAll();
};

/** Consulta de novo as fontes, ignorando o cache (usado pela agenda em dia de divulgação). */
export const refreshReleases = () => {
  started = true;
  return fetchAll();
};

export const useReleases = (): ReleasesState => {
  const [state, setState] = useState<ReleasesState>(LOADING);
  useEffect(() => {
    listeners.add(setState);
    setState(shared);
    start();
    return () => {
      listeners.delete(setState);
    };
  }, []);
  return state;
};

/** Divulgado nos últimos 7 dias? */
export const isFresh = (r: Release, today = todayIso()) => {
  if (!r.releasedOn) return false;
  const a = Date.UTC(+r.releasedOn.slice(0, 4), +r.releasedOn.slice(5, 7) - 1, +r.releasedOn.slice(8, 10));
  const b = Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10));
  return (b - a) / 86400000 <= 7;
};

export const releasedLabel = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return `${Number(d)} de ${MONTHS[Number(m) - 1]} de ${y}`;
};
