import React, { useEffect, useMemo, useState } from 'react';
import brazilMap from '@svg-maps/brazil';
import { ArrowLeft, ArrowRight, MapPinned } from 'lucide-react';
import { useStatesData, type StatesMetric, type StateValue } from '../../lib/statesData';
import { explainerHref, homeHref } from '../../lib/routes';
import { OneSentence } from '../ui/RangeField';
import { recordGame } from '../../lib/progress';
import { CoinLoader } from '../ui/CoinLoader';
import { Skeleton } from '../ui/Skeleton';

/** Os tipos do pacote dependem de outro pacote; declaramos o formato aqui. */
const brazil = brazilMap as unknown as { viewBox: string; locations: Array<{ id: string; name: string; path: string }> };

const pct = (v: number) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}%`;

const METRICS: Record<StatesMetric, { tab: string; title: string; intro: string; explainer: string; note: string }> = {
  desemprego: {
    tab: 'Desemprego',
    title: 'Taxa de desemprego por estado',
    intro: 'Percentual da força de trabalho que procurou emprego e não encontrou, no último trimestre divulgado.',
    explainer: 'desemprego',
    note: 'Fonte: IBGE, PNAD Contínua trimestral (tabela 4099). Os 26 estados e o Distrito Federal.',
  },
  inflacao: {
    tab: 'Inflação',
    title: 'Inflação em 12 meses nas áreas do IPCA',
    intro: 'O IBGE pesquisa preços em 16 áreas: dez regiões metropolitanas, Brasília e cinco capitais. Os estados em cinza não têm área pesquisada; para eles vale a média nacional.',
    explainer: 'inflacao-pessoal',
    note: 'Fonte: IBGE, IPCA (tabela 7060), acumulado em 12 meses. Cada estado colorido mostra a área pesquisada nele.',
  },
};

/** 5 faixas iguais entre o menor e o maior valor. */
const binOf = (v: number, min: number, max: number) => (max === min ? 2 : Math.min(4, Math.floor(((v - min) / (max - min)) * 5)));

export const StatesMap: React.FC = () => {
  useEffect(() => {
    document.title = "O Brasil por estado: desemprego e inflação | King's Economy";
  }, []);
  const [metric, setMetric] = useState<StatesMetric>('desemprego');
  const data = useStatesData(metric);
  const [selected, setSelectedState] = useState<string | null>(null);
  const setSelected = (uf: string | null) => {
    setSelectedState(uf);
    if (uf) recordGame((g) => ({ ...g, statesMap: true }));
  };
  const cfg = METRICS[metric];

  const byUf = useMemo(() => {
    const m = new Map<string, StateValue>();
    if (data.status === 'ok') data.data.values.forEach((v) => m.set(v.uf, v));
    return m;
  }, [data]);
  const values = data.status === 'ok' ? data.data.values.map((v) => v.value) : [];
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 1;
  const ranked = data.status === 'ok' ? [...data.data.values].sort((a, b) => b.value - a.value) : [];
  const sel = selected ? brazil.locations.find((l) => l.id === selected) : null;
  const selValue = selected ? byUf.get(selected) : undefined;

  return (
    <main id="main" tabIndex={-1} className="explainer-page sim-page map-page">
      <div className="wrap explainer-wrap">
        <nav className="breadcrumb" aria-label="Você está em">
          <a href={homeHref('#topo')}>
            <ArrowLeft aria-hidden="true" size={16} /> Início
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Brasil por estado</span>
        </nav>

        <header className="explainer-head">
          <p className="story-labels">
            <span className="level is-start">
              <MapPinned aria-hidden="true" size={14} /> Mapa
            </span>
          </p>
          <h1>O Brasil por estado</h1>
          <p className="explainer-index-lede">
            A média nacional esconde diferenças grandes. Toque num estado para ver o número dele
            ao lado do número do Brasil.
          </p>
        </header>

        <OneSentence>
          o mesmo país pode ter desemprego de pleno emprego num estado e de crise em outro; olhar só
          a média é como medir a febre da família pela média dos termômetros.
        </OneSentence>

        <div className="map-tabs" role="tablist" aria-label="Indicador">
          {(Object.keys(METRICS) as StatesMetric[]).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={metric === k}
              className={`chip ${metric === k ? 'is-active' : ''}`}
              onClick={() => {
                setMetric(k);
                setSelected(null);
              }}
            >
              {METRICS[k].tab}
            </button>
          ))}
        </div>

        <section className="explainer-block" aria-labelledby="mapa-titulo">
          <h2 id="mapa-titulo">{cfg.title}</h2>
          <p className="budget-hint">
            {cfg.intro}
            {data.status === 'ok' && data.data.period ? ` Dado de ${data.data.period}.` : ''}
          </p>

          {data.status === 'loading' && (
            <div className="loading-over">
              <Skeleton height="24rem" radius="var(--raio)" className="agenda-skeleton" />
              <CoinLoader size={96} caption="Buscando os dados do IBGE…" />
            </div>
          )}
          {data.status === 'error' && (
            <p className="explainer-chart-error">O IBGE não respondeu agora. Tente de novo em alguns minutos.</p>
          )}

          {data.status === 'ok' && (
            <div className="map-layout">
              <figure className="map-figure">
                <svg viewBox={brazil.viewBox} role="group" aria-label={`${cfg.title}: mapa do Brasil`}>
                  {/* O estado selecionado vai por último, para o contorno ficar por cima dos vizinhos. */}
                  {[...brazil.locations]
                    .sort((a, b) => Number(a.id === selected) - Number(b.id === selected))
                    .map((loc) => {
                      const v = byUf.get(loc.id);
                      const bin = v ? binOf(v.value, min, max) : -1;
                      const label = v ? `${loc.name}: ${pct(v.value)}${metric === 'inflacao' ? ` (${v.label})` : ''}` : `${loc.name}: sem área pesquisada`;
                      return (
                        <path
                          key={loc.id}
                          d={loc.path}
                          className={`map-state bin-${bin} ${selected === loc.id ? 'is-selected' : ''}`}
                          tabIndex={0}
                          role="button"
                          aria-label={label}
                          aria-pressed={selected === loc.id}
                          onClick={() => setSelected(loc.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelected(loc.id);
                            }
                          }}
                        >
                          <title>{label}</title>
                        </path>
                      );
                    })}
                </svg>
                <figcaption className="map-legend" aria-hidden="true">
                  <span>{pct(min)}</span>
                  {[0, 1, 2, 3, 4].map((b) => (
                    <span key={b} className={`map-swatch bin-${b}`} />
                  ))}
                  <span>{pct(max)}</span>
                  {metric === 'inflacao' && (
                    <>
                      <span className="map-swatch bin--1" /> <span>sem área</span>
                    </>
                  )}
                </figcaption>
              </figure>

              <aside className="map-detail" aria-live="polite">
                {sel ? (
                  <>
                    <h3>{sel.name}</h3>
                    {selValue ? (
                      <>
                        <p className="map-detail-value">{pct(selValue.value)}</p>
                        {metric === 'inflacao' && <p className="map-detail-sub">Área pesquisada: {selValue.label}</p>}
                        <p>
                          Brasil: {pct(data.data.national)}.{' '}
                          {(() => {
                            const d = selValue.value - data.data.national;
                            if (Math.abs(d) < 0.05) return 'Praticamente igual à média nacional.';
                            return `${pct(Math.abs(d)).replace('%', '')} ponto${Math.abs(d) >= 2 ? 's' : ''} ${d > 0 ? 'acima' : 'abaixo'} da média nacional.`;
                          })()}
                        </p>
                        <p className="map-detail-sub">
                          {(() => {
                            const r = ranked.findIndex((x) => x.uf === selected) + 1;
                            const n = ranked.length;
                            return r === 1 ? `O maior de ${n}.` : r === n ? `O menor de ${n}.` : `${r}º maior de ${n}.`;
                          })()}
                        </p>
                      </>
                    ) : (
                      <p>O IBGE não pesquisa preços neste estado. Para ele, vale a inflação média do Brasil: {pct(data.data.national)}.</p>
                    )}
                  </>
                ) : (
                  <>
                    <h3>Brasil</h3>
                    <p className="map-detail-value">{pct(data.data.national)}</p>
                    <p className="map-detail-sub">Toque ou use Tab e Enter num estado para comparar.</p>
                  </>
                )}
              </aside>
            </div>
          )}

          {data.status === 'ok' && (
            <details className="sim-history">
              <summary>Ver a lista completa, do maior para o menor</summary>
              <ol className="map-ranking">
                {ranked.map((r) => (
                  <li key={`${r.uf}-${r.label}`}>
                    <span>{r.label}</span>
                    <span className="map-bar" aria-hidden="true">
                      <span style={{ width: `${(r.value / max) * 100}%` }} />
                    </span>
                    <strong>{pct(r.value)}</strong>
                  </li>
                ))}
              </ol>
            </details>
          )}

          <p className="sim-disclaimer">{cfg.note} Mapa: svg-maps (licença CC BY 4.0).</p>
          <p className="explainer-related-more">
            <a href={explainerHref(cfg.explainer)}>
              Entenda o indicador <ArrowRight aria-hidden="true" size={16} />
            </a>
          </p>
        </section>
      </div>
    </main>
  );
};
