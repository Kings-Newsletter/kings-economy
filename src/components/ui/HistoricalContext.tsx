import React from 'react';
import { ArrowRight, History } from 'lucide-react';
import { INDICATOR_CONTEXT, levelWord, position, rankPhrase } from '../../lib/indicatorContext';
import type { IndicatorId } from '../../lib/officialData';
import { monthName, useSgsHistory } from '../../lib/sgsHistory';
import { brl, pct } from '../../lib/format';
import { explainerHref } from '../../lib/routes';

const fmtFor = (unit: 'percent' | 'brl') => (v: number) => (unit === 'brl' ? brl(v, 2) : pct(v, 2, false));

/** Linha curta para a tabela de indicadores: "Alta para o histórico: maior que em 85% dos meses desde 2006". */
export const HistoricalBadge: React.FC<{ id: IndicatorId }> = ({ id }) => {
  const cfg = INDICATOR_CONTEXT[id];
  const data = useSgsHistory(cfg?.sgs ?? null, cfg?.years ?? 0);
  if (!cfg || data.status !== 'ok') return null;
  const pos = position(data.data);
  const word = levelWord(pos, cfg.gender);
  return (
    <small className="history-badge">
      <History aria-hidden="true" size={14} />
      <span>
        {word === 'no meio do caminho' ? 'No meio do histórico' : `${word[0].toUpperCase()}${word.slice(1)} para o histórico`}:{' '}
        {rankPhrase(pos)}.
      </span>
    </small>
  );
};

/** Bloco completo para a janela "Como ler": régua do mínimo ao máximo com a média e o valor atual. */
export const HistoricalContext: React.FC<{ id: IndicatorId }> = ({ id }) => {
  const cfg = INDICATOR_CONTEXT[id];
  const data = useSgsHistory(cfg?.sgs ?? null, cfg?.years ?? 0);
  if (!cfg) return null;
  if (data.status === 'loading') return <p className="history-context is-loading">Buscando o histórico no Banco Central…</p>;
  if (data.status === 'error') return null;

  const fmt = fmtFor(cfg.unit);
  const pos = position(data.data);
  const span = pos.max.value - pos.min.value || 1;
  const at = (v: number) => `${(((v - pos.min.value) / span) * 100).toFixed(1)}%`;
  const word = levelWord(pos, cfg.gender);
  const article = cfg.gender === 'f' ? 'A' : 'O';

  return (
    <section className="history-context" aria-labelledby={`hist-${id}`}>
      <h4 id={`hist-${id}`}>
        <History aria-hidden="true" size={18} /> Isso é alto ou baixo?
      </h4>
      <p>
        {word === 'no meio do caminho' ? (
          <>
            {article} {cfg.short} está no meio do caminho:{' '}
          </>
        ) : (
          <>
            {article} {cfg.short} está <strong>{word}</strong>:{' '}
          </>
        )}
        o dado de {monthName(pos.latest.month)} ({fmt(pos.latest.value)}) é {rankPhrase(pos)}. A média do
        período foi de {fmt(pos.mean)}.
      </p>
      <div className="history-ruler" role="img" aria-label={`Do mínimo de ${fmt(pos.min.value)} ao máximo de ${fmt(pos.max.value)}; média de ${fmt(pos.mean)}; agora em ${fmt(pos.latest.value)}.`}>
        <span className="history-ruler-track" />
        <span className="history-ruler-mean" style={{ left: at(pos.mean) }}>
          <span>média</span>
        </span>
        <span className="history-ruler-now" style={{ left: at(pos.latest.value) }}>
          <span>agora</span>
        </span>
      </div>
      <p className="history-ruler-ends" aria-hidden="true">
        <span>
          {fmt(pos.min.value)} <small>{monthName(pos.min.month)}</small>
        </span>
        <span>
          {fmt(pos.max.value)} <small>{monthName(pos.max.month)}</small>
        </span>
      </p>
      <p className="source-note">
        Série usada: {cfg.seriesLabel} (Banco Central, SGS {cfg.sgs}), desde {monthName(pos.first.month)}.
      </p>
      {cfg.explainer && (
        <a className="button button-small" href={explainerHref(cfg.explainer)}>
          Entender a fundo <ArrowRight aria-hidden="true" size={16} />
        </a>
      )}
    </section>
  );
};
