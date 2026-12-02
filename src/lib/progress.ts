/**
 * Progresso do leitor, guardado só no navegador dele (localStorage). Nada vai para servidor.
 * Junta o que cada parte do site já salvava (trilha, testes) com o registro dos jogos e das
 * páginas visitadas, e calcula os selos.
 */
import { BASIC_LESSONS } from '../data/basics';
import { EXPLAINERS } from '../data/explainers';
import { clearDaily, dailyStats, readDaily, type DailyStats } from './daily';

const LESSONS_KEY = 'ke-licoes-concluidas';
const QUIZ_KEY = 'ke-explicadores-v1';
const READ_KEY = 'ke-lidos-v1';
const GAMES_KEY = 'ke-jogos-v1';

export interface GamesRecord {
  copomFinished?: number;
  copomBest?: 'great' | 'ok' | 'bad';
  budgetBest?: number;
  timeMachine?: boolean;
  statesMap?: boolean;
}

const readJson = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
};

export const markExplainerRead = (slug: string) => {
  const read = readJson<string[]>(READ_KEY, []);
  if (!read.includes(slug)) writeJson(READ_KEY, [...read, slug]);
};

const TONE_RANK = { bad: 0, ok: 1, great: 2 } as const;

export const recordGame = (update: (g: GamesRecord) => GamesRecord) => {
  writeJson(GAMES_KEY, update(readJson<GamesRecord>(GAMES_KEY, {})));
};

export const recordCopom = (tone: 'great' | 'ok' | 'bad') =>
  recordGame((g) => ({
    ...g,
    copomFinished: (g.copomFinished ?? 0) + 1,
    copomBest: g.copomBest && TONE_RANK[g.copomBest] >= TONE_RANK[tone] ? g.copomBest : tone,
  }));

export const recordBudget = (score: number) => recordGame((g) => ({ ...g, budgetBest: Math.max(g.budgetBest ?? 0, score) }));

export interface Progress {
  lessons: string[];
  quizzes: Record<string, number>;
  read: string[];
  games: GamesRecord;
  daily: DailyStats;
}

export const readProgress = (): Progress => {
  const lessons = readJson<unknown>(LESSONS_KEY, []);
  const quizzes = readJson<unknown>(QUIZ_KEY, {});
  const read = readJson<unknown>(READ_KEY, []);
  return {
    lessons: Array.isArray(lessons) ? lessons.filter((v): v is string => typeof v === 'string') : [],
    quizzes: quizzes && typeof quizzes === 'object' ? (quizzes as Record<string, number>) : {},
    read: Array.isArray(read) ? read.filter((v): v is string => typeof v === 'string') : [],
    games: readJson<GamesRecord>(GAMES_KEY, {}),
    daily: dailyStats(readDaily()),
  };
};

export const clearProgress = () => {
  clearDaily();
  for (const k of [LESSONS_KEY, QUIZ_KEY, READ_KEY, GAMES_KEY]) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* nada a apagar */
    }
  }
};

export interface Badge {
  id: string;
  title: string;
  how: string;
  earned: boolean;
}

export const badges = (p: Progress): Badge[] => {
  const totalLessons = BASIC_LESSONS.length;
  const quizCount = (slug: string) => EXPLAINERS.find((e) => e.slug === slug)?.quiz.length ?? 3;
  const perfect = Object.entries(p.quizzes).filter(([slug, score]) => score >= quizCount(slug));
  const readOrTested = new Set([...p.read, ...Object.keys(p.quizzes)]);
  return [
    { id: 'primeiros-passos', title: 'Primeiros passos', how: 'Conclua uma lição da trilha "Economia do zero".', earned: p.lessons.length >= 1 },
    { id: 'do-zero', title: 'Do zero ao noticiário', how: `Conclua as ${totalLessons} lições da trilha.`, earned: p.lessons.length >= totalLessons },
    { id: 'curioso', title: 'Curioso', how: 'Leia 3 explicadores.', earned: readOrTested.size >= 3 },
    { id: 'enciclopedia', title: 'Enciclopédia', how: `Leia todos os ${EXPLAINERS.length} explicadores.`, earned: EXPLAINERS.every((e) => readOrTested.has(e.slug)) },
    { id: 'mente-afiada', title: 'Mente afiada', how: 'Gabarite o teste de um explicador.', earned: perfect.length >= 1 },
    { id: 'gabarito', title: 'Gabarito geral', how: 'Gabarite os testes de todos os explicadores.', earned: EXPLAINERS.every((e) => (p.quizzes[e.slug] ?? 0) >= e.quiz.length) },
    { id: 'mandato', title: 'Mandato cumprido', how: 'Termine as oito reuniões do simulador do Copom.', earned: (p.games.copomFinished ?? 0) >= 1 },
    { id: 'pouso-suave', title: 'Pouso suave', how: 'Leve a inflação ao centro da meta no simulador sem estragar o emprego.', earned: p.games.copomBest === 'great' },
    { id: 'tesouro', title: 'Analista do Tesouro', how: 'Acerte 90% ou mais no jogo do orçamento.', earned: (p.games.budgetBest ?? 0) >= 90 },
    { id: 'viajante', title: 'Viajante do tempo', how: 'Use a máquina do tempo do real.', earned: Boolean(p.games.timeMachine) },
    { id: 'constante', title: 'Constante', how: 'Responda a pergunta do dia 3 dias seguidos.', earned: p.daily.best >= 3 },
    { id: 'habito', title: 'Hábito de leitor', how: 'Responda a pergunta do dia 7 dias seguidos.', earned: p.daily.best >= 7 },
    { id: 'volta-ao-brasil', title: 'Volta ao Brasil', how: 'Compare um estado no mapa do Brasil.', earned: Boolean(p.games.statesMap) },
  ];
};
