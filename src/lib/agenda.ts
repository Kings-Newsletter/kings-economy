/**
 * Monta a agenda: reuniões do Copom (calendário oficial, em src/data/agenda.ts) e
 * divulgações do IBGE (API de calendário, consultada no navegador e guardada por 6 horas).
 */
import { useEffect, useState } from 'react';
import { COPOM_MEETINGS, IBGE_ALIASES, type AgendaKind } from '../data/agenda';

export interface AgendaEvent {
  kind: AgendaKind;
  /** aaaa-mm-dd do primeiro dia */
  date: string;
  /** aaaa-mm-dd do último dia (reuniões de dois dias) */
  end: string;
  title: string;
}

const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];
const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Data de hoje no fuso de quem lê, aaaa-mm-dd. */
export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const shiftDay = (iso: string, delta: number) =>
  new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + delta)).toISOString().slice(0, 10);

export const daysBetween = (a: string, b: string) =>
  Math.round((Date.UTC(+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)) - Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10))) / 86400000);

/** "8 e 9 de dezembro" ou "11 de dezembro" */
export const dateLabel = (e: AgendaEvent) => {
  const [, m1, d1] = e.date.split('-').map(Number);
  const [, m2, d2] = e.end.split('-').map(Number);
  if (e.date === e.end) return `${d1} de ${MONTHS[m1 - 1]}`;
  if (m1 === m2) return `${d1} e ${d2} de ${MONTHS[m1 - 1]}`;
  return `${d1} de ${MONTHS[m1 - 1]} e ${d2} de ${MONTHS[m2 - 1]}`;
};

export const weekday = (iso: string) =>
  new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)))
  );

/** "hoje", "amanhã", "em 6 dias", "acontecendo agora" */
export const whenLabel = (e: AgendaEvent, today = todayIso()) => {
  if (today >= e.date && today <= e.end && e.date !== e.end) return 'acontecendo agora';
  const n = daysBetween(today, e.date);
  if (n === 0) return 'hoje';
  if (n === 1) return 'amanhã';
  return `em ${n} dias`;
};

const copomEvents = (): AgendaEvent[] =>
  COPOM_MEETINGS.map((m) => ({ kind: 'copom' as const, date: m.start, end: m.end, title: 'Reunião do Copom' }));

interface IbgeItem {
  data_divulgacao: string;
  mes_referencia_inicio: number;
  ano_referencia_inicio: number;
}

const ibgeTitle = (kind: Exclude<AgendaKind, 'copom'>, item: IbgeItem) => {
  const m = item.mes_referencia_inicio;
  const y = item.ano_referencia_inicio;
  if (kind === 'ipca') return `IPCA de ${MONTHS[m - 1]} de ${y}`;
  if (kind === 'pib') {
    const q = Math.ceil(m / 3);
    return q === 4 ? `PIB do 4º trimestre e do ano de ${y}` : `PIB do ${q}º trimestre de ${y}`;
  }
  return `Desemprego no trimestre até ${MONTHS_SHORT[m - 1]}/${y}`;
};

const fetchIbge = async (kind: Exclude<AgendaKind, 'copom'>): Promise<AgendaEvent[]> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(`https://servicodados.ibge.gov.br/api/v3/calendario/${IBGE_ALIASES[kind]}?qtd=4`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as { items?: IbgeItem[] };
    return (body.items ?? [])
      .map((item): AgendaEvent | null => {
        const [d, m, y] = (item.data_divulgacao ?? '').slice(0, 10).split('/');
        const date = `${y}-${m}-${d}`;
        return /^\d{4}-\d{2}-\d{2}$/.test(date) && item.mes_referencia_inicio
          ? { kind, date, end: date, title: ibgeTitle(kind, item) }
          : null;
      })
      .filter((e): e is AgendaEvent => e !== null);
  } finally {
    clearTimeout(timer);
  }
};

const CACHE_KEY = 'ke-agenda-ibge-v1';
const TTL_MS = 6 * 60 * 60 * 1000;

const loadIbge = async (): Promise<AgendaEvent[]> => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const { savedAt, data } = JSON.parse(raw) as { savedAt: number; data: AgendaEvent[] };
      if (Date.now() - savedAt < TTL_MS && Array.isArray(data)) return data;
    }
  } catch {
    /* segue para a busca */
  }
  const results = await Promise.allSettled((Object.keys(IBGE_ALIASES) as Array<Exclude<AgendaKind, 'copom'>>).map(fetchIbge));
  const data = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
  if (results.every((r) => r.status === 'fulfilled')) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data }));
    } catch {
      /* sem armazenamento */
    }
  }
  return data;
};

export interface AgendaState {
  /** Eventos de hoje em diante. */
  events: AgendaEvent[];
  /** Eventos que terminaram nos últimos 7 dias (a agenda mostra o resultado deles). */
  recent: AgendaEvent[];
  /** aaaa-mm-dd de quem lê; null antes de a página montar no navegador. */
  today: string | null;
  /** true enquanto o IBGE ainda não respondeu (o Copom já aparece). */
  loadingIbge: boolean;
  ibgeFailed: boolean;
}

/** Próximos eventos a partir de hoje, em ordem de data. */
export const useAgenda = (): AgendaState => {
  const [ibge, setIbge] = useState<{ data: AgendaEvent[]; status: 'loading' | 'ok' | 'error' }>({ data: [], status: 'loading' });
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    setToday(todayIso());
    let alive = true;
    loadIbge()
      .then((data) => alive && setIbge({ data, status: data.length ? 'ok' : 'error' }))
      .catch(() => alive && setIbge({ data: [], status: 'error' }));
    return () => {
      alive = false;
    };
  }, []);

  // Antes de montar no navegador não há "hoje": nada é listado (evita datas do build).
  const all = today
    ? [...copomEvents(), ...ibge.data]
        .sort((a, b) => a.date.localeCompare(b.date))
        // A mesma divulgação pode vir repetida se a API devolver duplicatas.
        .filter((e, i, list) => list.findIndex((o) => o.kind === e.kind && o.date === e.date) === i)
    : [];
  const weekAgo = today ? shiftDay(today, -7) : '';
  const events = today ? all.filter((e) => e.end >= today) : [];
  const recent = today ? all.filter((e) => e.end < today && e.end >= weekAgo) : [];

  return { events, recent, today, loadingIbge: ibge.status === 'loading', ibgeFailed: ibge.status === 'error' };
};
