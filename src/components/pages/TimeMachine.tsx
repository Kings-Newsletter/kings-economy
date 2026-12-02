import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Hourglass } from 'lucide-react';
import { useSgsHistory, monthName, type MonthPoint } from '../../lib/sgsHistory';
import { useWidth } from '../../lib/useWidth';
import { brl } from '../../lib/format';
import { explainerHref, homeHref, pageHref } from '../../lib/routes';
import { OneSentence } from '../ui/RangeField';
import { recordGame } from '../../lib/progress';
import { ShareButton } from '../ui/ShareButton';
import { Skeleton } from '../ui/Skeleton';

const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];
const FIRST = '1994-07';
const longMonth = (m: string) => `${MONTHS[Number(m.slice(5, 7)) - 1]} de ${m.slice(0, 4)}`;
const pct = (v: number) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

const PRESETS: Array<{ label: string; month: string }> = [
  { label: 'Começo do Real', month: '1994-07' },
  { label: '2002', month: '2002-01' },
  { label: '2010', month: '2010-01' },
  { label: '2016', month: '2016-01' },
  { label: '2020', month: '2020-01' },
];

/** Poder de compra de R$ 100 guardados desde o mês escolhido. */
const ErosionChart: React.FC<{ path: Array<{ month: string; value: number }> }> = ({ path }) => {
  const { ref, width: w } = useWidth(640);
  const h = 190;
  const pad = { l: 54, r: 12, t: 12, b: 24 };
  const x = (i: number) => pad.l + (i / Math.max(path.length - 1, 1)) * (w - pad.l - pad.r);
  const y = (v: number) => pad.t + (h - pad.t - pad.b) * (1 - v / 100);
  const d = path.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ');
  const years = path
    .map((p, i) => ({ i, y: Number(p.month.slice(0, 4)), jan: p.month.endsWith('-01') }))
    .filter((t) => t.jan);
  const step = Math.max(1, Math.ceil(years.length / (w < 480 ? 4 : 8)));
  const last = path[path.length - 1];
  return (
    <figure className="sim-chart">
      <div ref={ref} className="chart-canvas">
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label={`R$ 100 guardados em ${monthName(path[0].month)} compram, em ${monthName(last.month)}, o equivalente a R$ ${last.value.toFixed(2).replace('.', ',')} daquela época.`}
        >
          {[0, 25, 50, 75, 100].map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={w - pad.r} y1={y(t)} y2={y(t)} className="chart-grid" />
              <text x={pad.l - 6} y={y(t)} className="chart-tick" textAnchor="end" dominantBaseline="middle">
                R$ {t}
              </text>
            </g>
          ))}
          {years
            .filter((_, k) => k % step === 0)
            .map((t) => (
              <text key={t.y} x={x(t.i)} y={h - 6} className="chart-tick" textAnchor="middle">
                {t.y}
              </text>
            ))}
          <path d={`${d} L${x(path.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`} className="explainer-area" />
          <path d={d} className="chart-line is-nominal" />
          <circle cx={x(path.length - 1)} cy={y(last.value)} r={4.5} className="chart-dot is-nominal" />
        </svg>
      </div>
      <figcaption>
        Quanto R$ 100 guardados no colchão em {monthName(path[0].month)} compram ao longo do tempo,
        em dinheiro daquela época.
      </figcaption>
    </figure>
  );
};

export const TimeMachine: React.FC = () => {
  useEffect(() => {
    document.title = "Máquina do tempo do real: corrija valores pela inflação | King's Economy";
  }, []);
  const ipca = useSgsHistory(433, 33);
  const wage = useSgsHistory(1619, 33);
  const [amount, setAmount] = useState(1000);
  const [year, setYear] = useState(2010);
  const [month, setMonth] = useState(1);

  const series = useMemo<MonthPoint[]>(
    () => (ipca.status === 'ok' ? ipca.data.filter((p) => p.month >= FIRST) : []),
    [ipca]
  );
  const lastMonth = series.length ? series[series.length - 1].month : null;
  const years = useMemo(() => {
    const end = lastMonth ? Number(lastMonth.slice(0, 4)) : new Date().getFullYear();
    return Array.from({ length: end - 1994 + 1 }, (_, i) => 1994 + i);
  }, [lastMonth]);

  let start = `${year}-${String(month).padStart(2, '0')}`;
  if (start < FIRST) start = FIRST;
  if (lastMonth && start > lastMonth) start = lastMonth;

  const result = useMemo(() => {
    if (!series.length || !lastMonth) return null;
    let factor = 1;
    const path: Array<{ month: string; value: number }> = [{ month: start, value: 100 }];
    for (const p of series) {
      if (p.month <= start) continue;
      factor *= 1 + p.value / 100;
      path.push({ month: p.month, value: 100 / factor });
    }
    return { factor, path };
  }, [series, start, lastMonth]);

  const wageNow = useMemo(() => {
    if (wage.status !== 'ok') return null;
    const today = new Date();
    const cap = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const pts = wage.data.filter((p) => p.month <= cap);
    return pts[pts.length - 1] ?? null;
  }, [wage]);
  const wageThen = wage.status === 'ok' ? wage.data.find((p) => p.month === start) ?? null : null;

  const hasResult = Boolean(result);
  useEffect(() => {
    if (hasResult) recordGame((g) => ({ ...g, timeMachine: true }));
  }, [hasResult]);

  const setPreset = (m: string) => {
    setYear(Number(m.slice(0, 4)));
    setMonth(Number(m.slice(5, 7)));
  };

  return (
    <main id="main" tabIndex={-1} className="explainer-page sim-page">
      <div className="wrap explainer-wrap">
        <nav className="breadcrumb" aria-label="Você está em">
          <a href={pageHref('no-seu-bolso')}>
            <ArrowLeft aria-hidden="true" size={16} /> No seu bolso
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Máquina do tempo</span>
        </nav>

        <header className="explainer-head">
          <p className="story-labels">
            <span className="level is-start">
              <Hourglass aria-hidden="true" size={14} /> Calculadora
            </span>
          </p>
          <h1>Máquina do tempo do real</h1>
          <p className="explainer-index-lede">
            Quanto valeria hoje um dinheiro de outra época? Escolha um valor e um mês desde o
            começo do Real, em julho de 1994, e veja o efeito da inflação.
          </p>
        </header>

        <OneSentence>
          a inflação não tira o dinheiro da sua carteira; ela tira o que o dinheiro consegue
          comprar, um pouco por mês, até a diferença ficar enorme.
        </OneSentence>

        <section className="explainer-block" aria-labelledby="viagem">
          <h2 id="viagem">Para onde vamos?</h2>
          <div className="tm-form">
            <label className="tm-field">
              <span>Valor (R$)</span>
              <span className="input-prefix" aria-hidden="true">R$</span>
              <input
                type="number"
                inputMode="decimal"
                min={0}
                step={10}
                value={Number.isFinite(amount) ? amount : ''}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
              />
            </label>
            <label className="tm-field">
              <span>Mês</span>
              <span className="select-wrap">
                <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i + 1}>
                      {m[0].toUpperCase() + m.slice(1)}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" size={18} className="select-chevron" />
              </span>
            </label>
            <label className="tm-field">
              <span>Ano</span>
              <span className="select-wrap">
                <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" size={18} className="select-chevron" />
              </span>
            </label>
          </div>
          <div className="tm-presets" role="group" aria-label="Atalhos">
            {PRESETS.map((p) => (
              <button
                key={p.month}
                type="button"
                className={`chip ${start === p.month ? 'is-active' : ''}`}
                aria-pressed={start === p.month}
                onClick={() => setPreset(p.month)}
              >
                {p.label}
              </button>
            ))}
          </div>

          {ipca.status === 'loading' && <Skeleton height="12rem" radius="var(--raio)" className="agenda-skeleton" />}
          {ipca.status === 'error' && (
            <p className="explainer-chart-error">
              O Banco Central não respondeu agora. Tente de novo em alguns minutos.
            </p>
          )}

          {result && lastMonth && (
            <div className="tm-result" aria-live="polite">
              <p className="tm-headline">
                {brl(amount, 2)} em {longMonth(start)} equivalem a
                <strong>{brl(amount * result.factor, 2)}</strong>
                em {longMonth(lastMonth)}.
              </p>
              <p>
                A inflação acumulada no período foi de <strong>{pct((result.factor - 1) * 100)}</strong>: os preços
                ficaram, em média, {result.factor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} vezes mais
                altos.
              </p>
              <p>
                Ao contrário: R$ 100 de hoje compram o que {brl(100 / result.factor, 2)} compravam em{' '}
                {longMonth(start)}.
              </p>
              {wageThen && wageNow && (
                <div className="tm-wage">
                  <h3>E o salário mínimo?</h3>
                  <p>
                    Em {longMonth(start)}, o salário mínimo era de {brl(wageThen.value, 2)}. Corrigido só pela
                    inflação, valeria hoje {brl(wageThen.value * result.factor, 2)}. O mínimo atual é de{' '}
                    {brl(wageNow.value, 2)}, ou seja,{' '}
                    {(() => {
                      const real = (wageNow.value / (wageThen.value * result.factor) - 1) * 100;
                      if (Math.abs(real) < 0.5) return 'praticamente igual à inflação do período.';
                      return real > 0
                        ? `${pct(real)} acima da inflação do período: um ganho real de poder de compra.`
                        : `${pct(Math.abs(real))} abaixo da inflação do período: uma perda real de poder de compra.`;
                    })()}
                  </p>
                </div>
              )}
              {result.path.length > 2 && <ErosionChart path={result.path} />}
              <div className="sim-actions">
                <ShareButton
                  card={{
                    kicker: 'Máquina do tempo do real',
                    big: brl(amount * result.factor, 2),
                    detail: `é quanto valem hoje ${brl(amount, 2)} de ${longMonth(start)}. A inflação do período foi de ${pct((result.factor - 1) * 100)}.`,
                    path: '/economy/maquina-do-tempo',
                    fileName: 'kings-economy-maquina-do-tempo',
                  }}
                />
              </div>
            </div>
          )}
        </section>

        <section className="explainer-sources" aria-labelledby="como-calcula">
          <h2 id="como-calcula">Como a conta é feita</h2>
          <ul className="sim-assumptions">
            <li>
              A correção usa o IPCA, a inflação oficial medida pelo IBGE, acumulado do mês seguinte ao escolhido
              até o último mês divulgado{lastMonth ? ` (${monthName(lastMonth)})` : ''}.
            </li>
            <li>O salário mínimo é o valor nominal de cada mês, na série do Banco Central.</li>
            <li>
              É a perda do dinheiro parado. Dinheiro aplicado teria rendido juros; quanto, depende da aplicação.
            </li>
            <li>Antes de julho de 1994 a moeda era outra, por isso a máquina começa no Real.</li>
          </ul>
          <p className="sim-disclaimer">Fontes: IPCA (IBGE, série SGS 433) e salário mínimo (série SGS 1619), via Banco Central.</p>
          <p className="explainer-related-more">
            <a href={explainerHref('inflacao-pessoal')}>
              Por que a sua inflação é diferente do IPCA <ArrowRight aria-hidden="true" size={16} />
            </a>
            <a href={homeHref('#topo')}>
              Início <ArrowRight aria-hidden="true" size={16} />
            </a>
          </p>
        </section>
      </div>
    </main>
  );
};
