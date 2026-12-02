import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CloudLightning,
  Gavel,
  Landmark,
  Play,
  RotateCcw,
  ScrollText,
  Trophy,
} from 'lucide-react';
import {
  BAND,
  FICTIONAL_SCENARIOS,
  MOVES,
  NEUTRAL_REAL_RATE,
  ROUNDS,
  TARGET,
  playRound,
  startGame,
  verdict,
  type Scenario,
  type SimState,
  type Snapshot,
} from '../../lib/copomModel';
import { useIndicators } from '../../lib/useIndicators';
import { pct } from '../../lib/format';
import { explainerHref, homeHref } from '../../lib/routes';
import { OneSentence } from '../ui/RangeField';
import { useWidth } from '../../lib/useWidth';
import { recordCopom } from '../../lib/progress';
import { ShareButton } from '../ui/ShareButton';

const p2 = (v: number) => pct(v, 2, false);

const moveLabel = (m: number) =>
  m === 0 ? 'Manter' : `${m > 0 ? '+' : '−'}${Math.abs(m).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;

/** Cenário com os dados oficiais mais recentes; nulo enquanto as fontes não respondem. */
const useTodayScenario = (): { scenario: Scenario | null; failed: boolean } => {
  const r = useIndicators();
  if (r.selic.status === 'ok' && r.ipca.status === 'ok' && r.pnad.status === 'ok') {
    return {
      failed: false,
      scenario: {
        id: 'hoje',
        name: 'Brasil hoje',
        description: `Dados oficiais mais recentes: Selic de ${p2(r.selic.data.latest)}, IPCA de ${p2(r.ipca.data.latest)} em 12 meses e desemprego de ${p2(r.pnad.data.latest)}. O jogo supõe a economia em equilíbrio no ponto de partida.`,
        fictional: false,
        start: { selic: r.selic.data.latest, inflation: r.ipca.data.latest, unemployment: r.pnad.data.latest, gap: 0 },
      },
    };
  }
  const failed = [r.selic, r.ipca, r.pnad].some((s) => s.status === 'error');
  return { scenario: null, failed };
};

const Meter: React.FC<{ label: string; value: number; prev?: number; note?: string; tone?: 'ok' | 'warn' | 'bad' }> = ({
  label,
  value,
  prev,
  note,
  tone = 'ok',
}) => {
  const diff = prev === undefined ? 0 : value - prev;
  return (
    <div className={`sim-meter is-${tone}`}>
      <span className="sim-meter-label">{label}</span>
      <strong>{p2(value)}</strong>
      {prev !== undefined && Math.abs(diff) >= 0.005 && (
        <span className="sim-meter-diff">
          {diff > 0 ? '▲' : '▼'} {Math.abs(diff).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} ponto
          {Math.abs(diff) >= 2 ? 's' : ''}
        </span>
      )}
      {note && <small>{note}</small>}
    </div>
  );
};

/** Trajetória da inflação e da Selic, com a faixa da meta. */
const Trajectory: React.FC<{ history: Snapshot[] }> = ({ history }) => {
  const { ref, width: w } = useWidth(640);
  const h = w < 480 ? 200 : 220;
  const pad = { l: 40, r: 12, t: 12, b: 26 };
  const values = history.flatMap((s) => [s.selic, s.inflation]).concat([BAND.low, BAND.high]);
  const lo = Math.min(0, ...values);
  const hi = Math.max(...values) + 1;
  const x = (i: number) => pad.l + (i / ROUNDS) * (w - pad.l - pad.r);
  const y = (v: number) => pad.t + (h - pad.t - pad.b) * (1 - (v - lo) / (hi - lo));
  const line = (k: 'selic' | 'inflation') => history.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s[k]).toFixed(1)}`).join(' ');
  const ticks = [0, 5, 10, 15, 20].filter((t) => t >= lo && t <= hi);
  return (
    <figure className="sim-chart">
      <div ref={ref} className="chart-canvas">
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Trajetória: Selic de ${p2(history[0].selic)} para ${p2(history[history.length - 1].selic)}; inflação de ${p2(history[0].inflation)} para ${p2(history[history.length - 1].inflation)}.`}>
          <rect x={pad.l} width={w - pad.l - pad.r} y={y(BAND.high)} height={y(BAND.low) - y(BAND.high)} className="sim-band" />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} className="chart-grid" />
              <text x={pad.l - 6} y={y(t)} className="chart-tick" textAnchor="end" dominantBaseline="middle">
                {t}%
              </text>
            </g>
          ))}
          {Array.from({ length: ROUNDS + 1 }, (_, i) => (
            <text key={i} x={x(i)} y={h - 6} className="chart-tick" textAnchor="middle">
              {i === 0 ? (w < 480 ? '' : 'início') : i}
            </text>
          ))}
          <path d={line('selic')} className="sim-line is-selic" />
          <path d={line('inflation')} className="sim-line is-inflation" />
          {history.length > 0 && (
            <>
              <circle cx={x(history.length - 1)} cy={y(history[history.length - 1].selic)} r={4} className="sim-dot is-selic" />
              <circle cx={x(history.length - 1)} cy={y(history[history.length - 1].inflation)} r={4} className="sim-dot is-inflation" />
            </>
          )}
        </svg>
      </div>
      <figcaption>
        <span className="sim-key is-selic">Selic</span>
        <span className="sim-key is-inflation">Inflação em 12 meses</span>
        <span className="sim-key is-band">Intervalo da meta (1,5% a 4,5%)</span>
      </figcaption>
    </figure>
  );
};

export const CopomSimulator: React.FC = () => {
  useEffect(() => {
    document.title = "Simulador: você é o Copom | King's Economy";
  }, []);
  const today = useTodayScenario();
  const [game, setGame] = useState<SimState | null>(null);
  const [scenario, setScenario] = useState<Scenario | null>(null);

  const scenarios = useMemo(
    () => (today.scenario ? [today.scenario, ...FICTIONAL_SCENARIOS] : FICTIONAL_SCENARIOS),
    [today.scenario]
  );

  const begin = (s: Scenario) => {
    setScenario(s);
    setGame(startGame(s.start));
  };

  const finished = game !== null && game.round >= ROUNDS;
  const prev = game && game.history.length > 1 ? game.history[game.history.length - 2] : undefined;
  const lastMinute = game?.minutes[game.minutes.length - 1];
  const realRate = game ? game.selic - game.inflation : 0;
  const result = finished && game ? verdict(game) : null;
  const resultTone = result?.tone;
  useEffect(() => {
    if (resultTone) recordCopom(resultTone);
  }, [resultTone]);

  return (
    <main id="main" tabIndex={-1} className="explainer-page sim-page">
      <div className="wrap explainer-wrap">
        <nav className="breadcrumb" aria-label="Você está em">
          <a href={homeHref('#topo')}>
            <ArrowLeft aria-hidden="true" size={16} /> Início
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Simulador do Copom</span>
        </nav>

        <header className="explainer-head">
          <p className="story-labels">
            <span className="level is-core">
              <Gavel aria-hidden="true" size={14} /> Simulador
            </span>
          </p>
          <h1>Você é o Copom</h1>
          <p className="explainer-index-lede">
            Oito reuniões, um ano. A cada 45 dias você decide a Selic. O objetivo: levar a
            inflação para perto de 3% sem jogar o desemprego para o alto. Parece fácil.
          </p>
        </header>

        <OneSentence>
          os juros demoram meses para fazer efeito, então quem decide olhando só o dado de hoje
          costuma chegar atrasado. Este jogo deixa você sentir isso na pele.
        </OneSentence>

        {!game && (
          <section className="explainer-block" aria-labelledby="cenario">
            <h2 id="cenario">Escolha o ponto de partida</h2>
            <div className="sim-scenarios">
              {!today.scenario && (
                <div className="sim-scenario is-pending">
                  <h3>Brasil hoje</h3>
                  <p>
                    {today.failed
                      ? 'As fontes oficiais não responderam agora. Tente um cenário fictício ou recarregue a página.'
                      : 'Buscando a Selic, o IPCA e o desemprego mais recentes no Banco Central…'}
                  </p>
                </div>
              )}
              {scenarios.map((s) => (
                <div key={s.id} className="sim-scenario">
                  <p className="sim-scenario-tag">{s.fictional ? 'Cenário fictício' : 'Dados oficiais'}</p>
                  <h3>{s.name}</h3>
                  <p>{s.description}</p>
                  <button type="button" className="button button-primary button-small" onClick={() => begin(s)}>
                    <Play aria-hidden="true" size={16} /> Começar
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {game && scenario && (
          <section className="explainer-block" aria-labelledby="painel">
            <h2 id="painel">
              <span className="explainer-block-icon">
                <Landmark aria-hidden="true" size={20} strokeWidth={1.9} />
              </span>
              {finished ? 'Fim do mandato' : `Reunião ${game.round + 1} de ${ROUNDS}`}
            </h2>
            <p className="sim-scenario-name">
              {scenario.name}
              {scenario.fictional ? ' (cenário fictício)' : ' (ponto de partida com dados oficiais)'}
            </p>

            <div className="sim-meters" aria-live="polite">
              <Meter label="Selic" value={game.selic} prev={prev?.selic} />
              <Meter
                label="Inflação em 12 meses"
                value={game.inflation}
                prev={prev?.inflation}
                note={`meta: ${TARGET}% (de 1,5% a 4,5%)`}
                tone={game.inflation > BAND.high || game.inflation < BAND.low ? 'bad' : Math.abs(game.inflation - TARGET) > 0.75 ? 'warn' : 'ok'}
              />
              <Meter
                label="Desemprego"
                value={game.unemployment}
                prev={prev?.unemployment}
                tone={game.unemployment - game.naturalUnemployment > 1.5 ? 'bad' : game.unemployment - game.naturalUnemployment > 0.5 ? 'warn' : 'ok'}
              />
            </div>
            <p className="sim-real">
              Juro real: <strong>{p2(realRate)}</strong>.{' '}
              {realRate > NEUTRAL_REAL_RATE + 0.25
                ? 'Acima do neutro do jogo (5%): a economia está sendo freada.'
                : realRate < NEUTRAL_REAL_RATE - 0.25
                  ? 'Abaixo do neutro do jogo (5%): a economia está sendo acelerada.'
                  : 'Perto do neutro do jogo (5%): nem freia nem acelera.'}
            </p>

            {lastMinute && (
              <article className="sim-minute" aria-live="polite">
                <h3>
                  <ScrollText aria-hidden="true" size={18} /> Comunicado da reunião {lastMinute.round}
                </h3>
                <p>
                  <strong>{lastMinute.decision}</strong> {lastMinute.comment}
                </p>
                {lastMinute.warning && (
                  <p className="sim-warning">
                    <AlertTriangle aria-hidden="true" size={18} /> {lastMinute.warning}
                  </p>
                )}
                {lastMinute.event && (
                  <p className="sim-event">
                    <CloudLightning aria-hidden="true" size={18} />
                    <span>
                      <strong>Enquanto isso: {lastMinute.event.title}.</strong> {lastMinute.event.text}
                    </span>
                  </p>
                )}
              </article>
            )}

            {!finished && (
              <fieldset className="sim-decision">
                <legend>Sua decisão (pontos percentuais na Selic)</legend>
                <div className="sim-moves">
                  {MOVES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`sim-move ${m > 0 ? 'is-up' : m < 0 ? 'is-down' : 'is-hold'}`}
                      onClick={() => setGame((g) => (g ? playRound(g, m) : g))}
                    >
                      {moveLabel(m)}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            <Trajectory history={game.history} />

            {result && (
              <div className={`sim-result is-${result.tone}`}>
                <Trophy aria-hidden="true" size={28} strokeWidth={1.8} />
                <div>
                  <h3>{result.title}</h3>
                  <p>{result.text}</p>
                  <p>
                    Saldo do mandato: inflação de {p2(game.history[0].inflation)} para {p2(game.inflation)}; desemprego
                    de {p2(game.history[0].unemployment)} para {p2(game.unemployment)}; Selic de {p2(game.history[0].selic)}{' '}
                    para {p2(game.selic)}.
                  </p>
                  <ShareButton
                    card={{
                      kicker: 'Eu fui o Copom',
                      big: result.title,
                      detail: `Em oito reuniões, levei a inflação de ${p2(game.history[0].inflation)} para ${p2(game.inflation)}, com desemprego de ${p2(game.unemployment)}. Consegue fazer melhor?`,
                      path: '/economy/simulador/copom',
                      fileName: 'kings-economy-copom',
                    }}
                  />
                </div>
              </div>
            )}

            <div className="sim-actions">
              <button type="button" className="button" onClick={() => setGame(startGame(scenario.start))}>
                <RotateCcw aria-hidden="true" size={16} /> Recomeçar
              </button>
              <button
                type="button"
                className="button"
                onClick={() => {
                  setGame(null);
                  setScenario(null);
                }}
              >
                Trocar de cenário
              </button>
              <a className="button button-primary" href={explainerHref('selic')}>
                Como a Selic funciona de verdade <ArrowRight aria-hidden="true" size={16} />
              </a>
            </div>

            {finished && game.minutes.length > 0 && (
              <details className="sim-history">
                <summary>Ver todos os comunicados</summary>
                <ol>
                  {game.minutes.map((m) => (
                    <li key={m.round}>
                      <strong>Reunião {m.round}:</strong> {m.decision}
                      {m.event && ` Evento: ${m.event.title.toLowerCase()}.`}
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </section>
        )}

        <section className="explainer-sources" aria-labelledby="como-o-jogo-funciona">
          <h2 id="como-o-jogo-funciona">Como o jogo calcula</h2>
          <p className="sim-disclaimer">
            É um modelo de brinquedo, feito para mostrar a direção e a demora dos efeitos, não
            para prever números. Suposições do jogo:
          </p>
          <ul className="sim-assumptions">
            <li>Juro real é a Selic menos a inflação em 12 meses.</li>
            <li>
              O jogo supõe um juro real neutro de 5% ao ano. Acima disso a economia esfria;
              abaixo, esquenta. É uma hipótese do jogo, não uma estimativa oficial.
            </li>
            <li>Os juros agem com atraso: conta a média do juro real das três últimas reuniões.</li>
            <li>Economia aquecida empurra a inflação para cima e o desemprego para baixo, e vice-versa.</li>
            <li>Cortar juros com a inflação acima do teto da meta abala a credibilidade e puxa a inflação para cima.</li>
            <li>Eventos externos (seca, dólar, petróleo, crise global) aparecem ao acaso em algumas reuniões.</li>
          </ul>
          <p className="sim-disclaimer">
            A meta de 3%, com intervalo de 1,5% a 4,5%, é a meta oficial definida pelo Conselho
            Monetário Nacional.
          </p>
        </section>
      </div>
    </main>
  );
};
