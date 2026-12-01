/**
 * Modelo de brinquedo do simulador "Você é o Copom".
 *
 * NÃO é previsão. As relações são simplificadas de propósito, para mostrar a DIREÇÃO e a
 * DEMORA dos efeitos dos juros, não o tamanho exato:
 *
 * - juro real ≈ Selic − inflação em 12 meses;
 * - o simulador SUPÕE um juro real neutro de 5% ao ano: acima disso a economia esfria,
 *   abaixo esquenta (hipótese do jogo, não estimativa oficial);
 * - os juros agem com atraso: conta a média do juro real das três últimas reuniões;
 * - economia aquecida (hiato positivo) empurra a inflação para cima e o desemprego para baixo;
 * - credibilidade: cortar juros com a inflação acima do teto faz o mercado desconfiar e
 *   empurra a inflação para cima.
 *
 * Cada rodada equivale a uma reunião do Copom (cerca de 45 dias); o jogo tem 8, um ano.
 */

export const NEUTRAL_REAL_RATE = 5;
export const TARGET = 3;
export const BAND = { low: 1.5, high: 4.5 };
export const ROUNDS = 8;
export const MOVES = [-1, -0.5, -0.25, 0, 0.25, 0.5, 1] as const;

export interface Snapshot {
  selic: number;
  inflation: number;
  unemployment: number;
  /** Hiato do produto: positivo = economia aquecida, negativo = fria. */
  gap: number;
}

export interface SimState extends Snapshot {
  round: number;
  credibility: number;
  realRates: number[];
  naturalUnemployment: number;
  history: Snapshot[];
  minutes: Minute[];
}

export interface Scenario {
  id: string;
  name: string;
  description: string;
  fictional: boolean;
  start: Snapshot;
}

export interface ShockEvent {
  title: string;
  text: string;
  inflation: number;
  gap: number;
}

export interface Minute {
  round: number;
  move: number;
  selic: number;
  decision: string;
  comment: string;
  warning?: string;
  event?: ShockEvent;
}

export const FICTIONAL_SCENARIOS: Scenario[] = [
  {
    id: 'choque',
    name: 'Inflação disparou',
    description: 'Cenário fictício: seca, dólar em alta e preços correndo. A inflação passou do teto e os juros estão baixos para o tamanho do problema.',
    fictional: true,
    start: { selic: 10.5, inflation: 8, unemployment: 7, gap: 1 },
  },
  {
    id: 'recessao',
    name: 'Economia parando',
    description: 'Cenário fictício: vendas caindo, empresas demitindo e inflação abaixo da meta. Os juros ainda estão altos.',
    fictional: true,
    start: { selic: 12, inflation: 2, unemployment: 9.5, gap: -2 },
  },
];

const EVENTS: ShockEvent[] = [
  { title: 'Seca no Centro-Oeste', text: 'A quebra de safra encarece arroz, feijão e carnes.', inflation: 0.35, gap: 0 },
  { title: 'Susto fiscal', text: 'O dólar dispara depois de dúvidas sobre as contas do governo.', inflation: 0.3, gap: -0.15 },
  { title: 'Safra recorde', text: 'Supermercados com comida mais barata por alguns meses.', inflation: -0.3, gap: 0.1 },
  { title: 'Petróleo cai lá fora', text: 'Gasolina e diesel aliviam nas bombas.', inflation: -0.2, gap: 0.05 },
  { title: 'Crise global', text: 'O mundo compra menos do Brasil e as exportações caem.', inflation: -0.1, gap: -0.5 },
  { title: 'Governo gasta mais', text: 'Um pacote de estímulos aquece o consumo.', inflation: 0.1, gap: 0.4 },
];

/** Probabilidade de a reunião não ter nenhum evento externo. */
const QUIET = 0.45;

export const startGame = (s: Snapshot): SimState => ({
  ...s,
  round: 0,
  credibility: 1,
  realRates: [],
  naturalUnemployment: s.unemployment,
  history: [s],
  minutes: [],
});

const round2 = (v: number) => Math.round(v * 100) / 100;
const fmt = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const decisionText = (move: number, selic: number) => {
  if (move === 0) return `O Copom manteve a Selic em ${fmt(selic)}% ao ano.`;
  const size = fmt(Math.abs(move)).replace(/,00$/, '');
  return `O Copom ${move > 0 ? 'subiu' : 'cortou'} a Selic em ${size} ponto${Math.abs(move) >= 2 ? 's' : ''}, para ${fmt(selic)}% ao ano.`;
};

const commentText = (move: number) => {
  if (move >= 1) return 'Pancada nos juros. O crédito encarece já nas próximas semanas, e a concessionária da esquina sente primeiro.';
  if (move > 0) return 'Sinal de que o Banco Central não está para brincadeira com a inflação. Financiamentos ficam um pouco mais caros.';
  if (move === 0) return 'Juros mantidos. O mercado passou a tarde tentando adivinhar o que vem na próxima reunião.';
  if (move <= -1) return 'Corte forte. O crédito barateia, o lojista comemora e a inflação fica de olho.';
  return 'Corte moderado. Parcelas e financiamentos devem baratear aos poucos.';
};

/** Uma reunião: aplica a decisão, sorteia (ou não) um evento e avança a economia. */
export const playRound = (state: SimState, move: number, rand: () => number = Math.random): SimState => {
  const selic = Math.max(2, round2(state.selic + move));
  let credibility = state.credibility;
  let warning: string | undefined;
  if (move < 0 && state.inflation > BAND.high) {
    credibility = Math.max(0, credibility - 0.2);
    warning = 'O mercado achou cedo demais para cortar com a inflação acima do teto. As expectativas de inflação subiram.';
  } else if (move > 0 && state.inflation > TARGET) {
    credibility = Math.min(1, credibility + 0.1);
  }

  const realRates = [...state.realRates, selic - state.inflation];
  const recent = realRates.slice(-3);
  const avgReal = recent.reduce((a, b) => a + b, 0) / recent.length;

  const event = rand() < QUIET ? undefined : EVENTS[Math.floor(rand() * EVENTS.length) % EVENTS.length];

  const gap = round2(0.8 * state.gap - 0.14 * (avgReal - NEUTRAL_REAL_RATE) + (event?.gap ?? 0));
  const anchor = 0.06 * credibility * (TARGET - state.inflation) + (1 - credibility) * 0.15;
  const inflation = round2(Math.max(-2, state.inflation + 0.25 * gap + anchor + (event?.inflation ?? 0)));
  const unemployment = round2(
    Math.max(3, state.unemployment - 0.2 * gap + 0.08 * (state.naturalUnemployment - state.unemployment))
  );

  const minute: Minute = {
    round: state.round + 1,
    move,
    selic,
    decision: decisionText(move, selic),
    comment: commentText(move),
    warning,
    event,
  };

  const snap = { selic, inflation, unemployment, gap };
  return {
    ...state,
    ...snap,
    round: state.round + 1,
    credibility,
    realRates,
    history: [...state.history, snap],
    minutes: [...state.minutes, minute],
  };
};

export interface Verdict {
  title: string;
  text: string;
  tone: 'great' | 'ok' | 'bad';
}

export const verdict = (s: SimState): Verdict => {
  const du = s.unemployment - s.naturalUnemployment;
  const inBand = s.inflation >= BAND.low && s.inflation <= BAND.high;
  if (s.inflation > BAND.high)
    return {
      title: 'Meta descumprida',
      text: 'A inflação terminou acima do teto de 4,5%. Na vida real, quando isso dura seis meses seguidos, o presidente do Banco Central precisa escrever uma carta aberta ao ministro da Fazenda explicando o que deu errado.',
      tone: 'bad',
    };
  if (s.inflation < BAND.low)
    return {
      title: 'Apertou demais',
      text: 'A inflação caiu abaixo do piso de 1,5%. Parece bom, mas costuma vir com economia parada e desemprego em alta. Meta descumprida pelo outro lado.',
      tone: 'bad',
    };
  if (inBand && Math.abs(s.inflation - TARGET) <= 0.5 && du <= 0.5)
    return {
      title: 'Pouso suave',
      text: 'Inflação perto do centro da meta sem estrago no emprego. É o resultado que todo presidente de banco central quer e poucos conseguem.',
      tone: 'great',
    };
  if (du > 1.5)
    return {
      title: 'Meta cumprida, com custo alto',
      text: 'A inflação ficou dentro da meta, mas o desemprego subiu bastante no caminho. É o dilema clássico: juros altos por muito tempo esfriam também o emprego.',
      tone: 'ok',
    };
  return {
    title: 'Meta cumprida',
    text: 'A inflação terminou dentro do intervalo da meta. Dá para ajustar o ritmo e chegar mais perto dos 3% com menos solavancos.',
    tone: 'ok',
  };
};
