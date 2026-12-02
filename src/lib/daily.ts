/**
 * Pergunta do dia: uma pergunta por dia, igual para todo mundo, tirada dos testes dos
 * explicadores e da trilha "Economia do zero". O registro (respostas e sequência de dias)
 * fica só no navegador do leitor.
 */
import { BASIC_LESSONS } from '../data/basics';
import { EXPLAINERS } from '../data/explainers';
import { todayIso } from './agenda';

export interface DailyQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  why: string;
  /** De onde veio: o leitor pode ir ler mais. */
  source: { kind: 'explainer'; slug: string; title: string } | { kind: 'lesson'; id: string; title: string };
}

const POOL: DailyQuestion[] = [
  ...EXPLAINERS.flatMap((e) =>
    e.quiz.map((q, i) => ({
      id: `${e.slug}-${i}`,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      why: q.why,
      source: { kind: 'explainer' as const, slug: e.slug, title: e.title.split(':')[0] },
    }))
  ),
  ...BASIC_LESSONS.map((l) => ({
    id: `licao-${l.id}`,
    question: l.check.question,
    options: l.check.options,
    correctIndex: l.check.correctIndex,
    why: l.check.whyCorrect,
    source: { kind: 'lesson' as const, id: l.id, title: l.title },
  })),
];

/** Embaralhamento fixo (sempre o mesmo), para dias seguidos não repetirem o mesmo assunto. */
const ORDER = (() => {
  const idx = POOL.map((_, i) => i);
  let seed = 20261202;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
})();

const dayNumber = (iso: string) => Math.floor(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000);

export const questionFor = (iso: string): DailyQuestion => POOL[ORDER[dayNumber(iso) % ORDER.length]];

const shiftDay = (iso: string, delta: number) => {
  const d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + delta));
  return d.toISOString().slice(0, 10);
};

// ---------- Registro ----------

const KEY = 'ke-diaria-v1';

/** { 'aaaa-mm-dd': índice da opção escolhida, com acerto } */
export interface DailyLog {
  days: Record<string, { choice: number; correct: boolean }>;
}

export const readDaily = (): DailyLog => {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as DailyLog) : null;
    return parsed && parsed.days && typeof parsed.days === 'object' ? parsed : { days: {} };
  } catch {
    return { days: {} };
  }
};

export const answerDaily = (iso: string, choice: number): DailyLog => {
  const log = readDaily();
  if (log.days[iso]) return log;
  const q = questionFor(iso);
  log.days[iso] = { choice, correct: choice === q.correctIndex };
  // Guarda só o último ano e pouco.
  const keys = Object.keys(log.days).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - 400))) delete log.days[k];
  try {
    localStorage.setItem(KEY, JSON.stringify(log));
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
  return log;
};

export const clearDaily = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nada a apagar */
  }
};

export interface DailyStats {
  /** Dias seguidos respondidos até hoje (ou até ontem, se hoje ainda não respondeu). */
  streak: number;
  best: number;
  answered: number;
  correct: number;
}

export const dailyStats = (log: DailyLog, today = todayIso()): DailyStats => {
  const days = log.days;
  let streak = 0;
  let cursor = days[today] ? today : shiftDay(today, -1);
  while (days[cursor]) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  let best = 0;
  let run = 0;
  let prev = '';
  for (const d of Object.keys(days).sort()) {
    run = prev && shiftDay(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  const values = Object.values(days);
  return { streak, best, answered: values.length, correct: values.filter((v) => v.correct).length };
};
