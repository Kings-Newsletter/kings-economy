import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, Lock, RotateCcw, Scale, Trophy, Unlock } from 'lucide-react';
import { BUDGET_GDP_SHARE, BUDGET_GROUPS, BUDGET_SOURCE, BUDGET_TOTAL, BUDGET_YEAR } from '../../data/budget';
import { homeHref, pageHref } from '../../lib/routes';
import { OneSentence } from '../ui/RangeField';
import { recordBudget } from '../../lib/progress';
import { ShareButton } from '../ui/ShareButton';

const fmtPct = (v: number) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
const fmtBi = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} bi`;

const REAL = BUDGET_GROUPS.map((g) => (g.billions / BUDGET_TOTAL) * 100);
const FREE_SHARE = BUDGET_GROUPS.filter((g) => !g.mandatory).reduce((a, g) => a + g.billions, 0);

const START = BUDGET_GROUPS.map(() => 10);

const VERDICTS: Array<{ min: number; title: string; text: string }> = [
  { min: 90, title: 'Analista do Tesouro', text: 'Você conhece o orçamento melhor do que muito discurso de campanha.' },
  { min: 75, title: 'Bem informado', text: 'Errou alguns detalhes, mas entendeu o desenho geral: o grosso já tem dono.' },
  { min: 55, title: 'No caminho', text: 'A maior surpresa costuma ser o tamanho da Previdência e o pouco que sobra para escolher.' },
  { min: 0, title: 'Primeira leitura', text: 'Quase todo mundo erra feio na primeira vez. O orçamento não é o que parece no noticiário.' },
];

export const BudgetGame: React.FC = () => {
  useEffect(() => {
    document.title = "Adivinhe o orçamento federal | King's Economy";
  }, []);
  const [weights, setWeights] = useState<number[]>(START);
  const [revealed, setRevealed] = useState(false);

  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const guess = weights.map((w) => (w / sum) * 100);
  // Acerto = 100 menos metade da soma dos erros absolutos (0 a 100).
  const score = Math.max(0, Math.round(100 - guess.reduce((a, g, i) => a + Math.abs(g - REAL[i]), 0) / 2));
  const v = VERDICTS.find((x) => score >= x.min)!;
  const freePct = (FREE_SHARE / BUDGET_TOTAL) * 100;
  const guessedFree = BUDGET_GROUPS.reduce((a, g, i) => a + (g.mandatory ? 0 : guess[i]), 0);

  return (
    <main id="main" tabIndex={-1} className="explainer-page sim-page">
      <div className="wrap explainer-wrap">
        <nav className="breadcrumb" aria-label="Você está em">
          <a href={homeHref('#topo')}>
            <ArrowLeft aria-hidden="true" size={16} /> Início
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Adivinhe o orçamento</span>
        </nav>

        <header className="explainer-head">
          <p className="story-labels">
            <span className="level is-core">
              <Scale aria-hidden="true" size={14} /> Jogo
            </span>
          </p>
          <h1>Adivinhe para onde vai o orçamento</h1>
          <p className="explainer-index-lede">
            Em {BUDGET_YEAR}, o governo federal tem cerca de {fmtBi(BUDGET_TOTAL).replace(' bi', ' bilhões')} em
            despesas primárias, {fmtPct(BUDGET_GDP_SHARE)} do PIB. Arraste as barras para dizer
            quanto você acha que vai para cada grupo. Depois compare com o número oficial.
          </p>
        </header>

        <OneSentence>
          quase todo o orçamento já tem destino definido em lei antes de o ano começar; a parte
          que o governo realmente escolhe é bem menor do que parece.
        </OneSentence>

        <section className="explainer-block" aria-labelledby="palpite">
          <h2 id="palpite">{revealed ? 'Seu palpite contra o real' : 'Seu palpite'}</h2>
          <p className="budget-hint">
            {revealed
              ? 'Barra cheia: o número oficial. Marca escura: o seu palpite.'
              : 'Não precisa somar 100: a gente converte em porcentagem conforme você arrasta.'}
          </p>

          <ul className="budget-list">
            {BUDGET_GROUPS.map((g, i) => {
              const id = `budget-${g.id}`;
              const diff = guess[i] - REAL[i];
              return (
                <li key={g.id} className={`budget-row ${revealed ? 'is-revealed' : ''}`}>
                  <div className="budget-row-head">
                    <label htmlFor={id}>
                      {g.mandatory ? (
                        <Lock aria-hidden="true" size={15} className="budget-lock" />
                      ) : (
                        <Unlock aria-hidden="true" size={15} className="budget-free" />
                      )}
                      {g.name}
                    </label>
                    <span className="budget-figures">
                      <strong>{fmtPct(guess[i])}</strong>
                      {revealed && (
                        <span className={`budget-diff ${Math.abs(diff) < 3 ? 'is-close' : ''}`}>
                          real: {fmtPct(REAL[i])} ({diff > 0 ? '+' : diff < 0 ? '−' : ''}
                          {Math.abs(diff).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} p.p.)
                        </span>
                      )}
                    </span>
                  </div>
                  {revealed ? (
                    <div className="budget-bar" aria-hidden="true">
                      <span className="budget-bar-real" style={{ width: `${REAL[i]}%` }} />
                      <span className="budget-bar-guess" style={{ left: `${Math.min(guess[i], 99.5)}%` }} />
                    </div>
                  ) : (
                    <input
                      id={id}
                      type="range"
                      min={0}
                      max={60}
                      step={1}
                      value={weights[i]}
                      aria-valuetext={`${fmtPct(guess[i])} do orçamento`}
                      onChange={(e) =>
                        setWeights((w) => w.map((x, j) => (j === i ? Number(e.target.value) : x)))
                      }
                    />
                  )}
                  {revealed && (
                    <p className="budget-what">
                      <strong>{fmtBi(g.billions)}.</strong> {g.what}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>

          {!revealed ? (
            <button
              type="button"
              className="button button-primary"
              onClick={() => {
                setRevealed(true);
                recordBudget(score);
              }}
            >
              <Eye aria-hidden="true" size={18} /> Revelar os números oficiais
            </button>
          ) : (
            <>
              <div className={`sim-result ${score >= 75 ? 'is-great' : ''}`}>
                <Trophy aria-hidden="true" size={28} strokeWidth={1.8} />
                <div>
                  <h3>
                    {score}% de acerto: {v.title}
                  </h3>
                  <p>{v.text}</p>
                  <ShareButton
                    card={{
                      kicker: 'Adivinhe o orçamento federal',
                      big: `${score}% de acerto`,
                      detail: `${v.title}. Só ${fmtPct(freePct)} do orçamento federal fica fora das despesas obrigatórias. Quanto você acerta?`,
                      path: '/economy/simulador/orcamento',
                      fileName: 'kings-economy-orcamento',
                    }}
                  />
                </div>
              </div>

              <div className="budget-insight">
                <h3>O que quase todo mundo erra</h3>
                <p>
                  Os grupos com cadeado são <strong>despesas obrigatórias</strong>: estão em leis ou
                  na Constituição, e o governo não pode simplesmente deixar de pagar. Só{' '}
                  <strong>{fmtPct(freePct)}</strong> ({fmtBi(FREE_SHARE)}) fica fora delas, e parte
                  disso são emendas de parlamentares. Você apostou que {fmtPct(guessedFree)} era
                  livre.
                </p>
                <p>
                  Por isso, quando se fala em "cortar gastos", o debate quase sempre esbarra em mudar
                  regras, como as da Previdência, do salário mínimo ou dos pisos de saúde e
                  educação. Mexer só na parte livre não fecha a conta.
                </p>
              </div>

              <div className="sim-actions">
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setWeights(START);
                    setRevealed(false);
                  }}
                >
                  <RotateCcw aria-hidden="true" size={16} /> Jogar de novo
                </button>
                <a className="button button-primary" href={pageHref('dinheiro-publico')}>
                  Como funciona o limite de gastos <ArrowRight aria-hidden="true" size={16} />
                </a>
              </div>
            </>
          )}
        </section>

        <section className="explainer-sources" aria-labelledby="fonte-orcamento">
          <h2 id="fonte-orcamento">De onde vêm os números</h2>
          <p className="sim-disclaimer">
            Despesas primárias do governo central em {BUDGET_YEAR}, na programação usada pelo
            Congresso para analisar o orçamento de {BUDGET_YEAR + 1}. Não incluem transferências a
            estados e municípios nem os juros da dívida, que são despesa financeira.
          </p>
          <ul>
            <li>
              <a href={BUDGET_SOURCE.url} target="_blank" rel="noopener noreferrer">
                {BUDGET_SOURCE.label}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
};
