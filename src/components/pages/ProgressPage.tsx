import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, CircleCheck, Circle, Flame, Lock, Trophy } from 'lucide-react';
import { BASIC_LESSONS } from '../../data/basics';
import { EXPLAINERS } from '../../data/explainers';
import { badges, clearProgress, readProgress, type Progress } from '../../lib/progress';
import { budgetSimHref, copomSimHref, explainerHref, homeHref, statesHref, timeMachineHref } from '../../lib/routes';

const EMPTY: Progress = {
  lessons: [],
  quizzes: {},
  read: [],
  games: {},
  daily: { streak: 0, best: 0, answered: 0, correct: 0 },
};

export const ProgressPage: React.FC = () => {
  const [p, setP] = useState<Progress>(EMPTY);
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    document.title = "Meu progresso | King's Economy";
    setP(readProgress());
  }, []);

  const list = badges(p);
  const earned = list.filter((b) => b.earned).length;
  const readSet = new Set([...p.read, ...Object.keys(p.quizzes)]);
  const games = [
    { label: 'Simulador do Copom', href: copomSimHref(), done: (p.games.copomFinished ?? 0) > 0, note: p.games.copomFinished ? `${p.games.copomFinished} mandato${p.games.copomFinished > 1 ? 's' : ''}` : '' },
    { label: 'Adivinhe o orçamento', href: budgetSimHref(), done: p.games.budgetBest !== undefined, note: p.games.budgetBest !== undefined ? `melhor: ${p.games.budgetBest}%` : '' },
    { label: 'Máquina do tempo do real', href: timeMachineHref(), done: Boolean(p.games.timeMachine), note: '' },
    { label: 'Brasil por estado', href: statesHref(), done: Boolean(p.games.statesMap), note: '' },
  ];
  const total = BASIC_LESSONS.length + EXPLAINERS.length + games.length;
  const done = p.lessons.length + EXPLAINERS.filter((e) => readSet.has(e.slug)).length + games.filter((g) => g.done).length;
  const share = Math.round((Math.min(done, total) / total) * 100);

  return (
    <main id="main" tabIndex={-1} className="explainer-page sim-page">
      <div className="wrap explainer-wrap">
        <nav className="breadcrumb" aria-label="Você está em">
          <a href={homeHref('#topo')}>
            <ArrowLeft aria-hidden="true" size={16} /> Início
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Meu progresso</span>
        </nav>

        <header className="explainer-head">
          <h1>Meu progresso</h1>
          <p className="explainer-index-lede">
            O que você já leu, testou e jogou. Fica guardado só neste navegador: ninguém mais vê,
            e nada é enviado para o site.
          </p>
        </header>

        <div className="progress-hero">
          <div className="progress-ring" style={{ ['--p' as string]: `${share}` }} aria-hidden="true">
            <span>{share}%</span>
          </div>
          <div>
            <p className="progress-hero-title">
              {done} de {total} etapas · {earned} de {list.length} selos
            </p>
            <p>
              {share === 0
                ? 'Comece pela trilha "Economia do zero": são sete lições curtas.'
                : share < 50
                  ? 'Bom começo. Cada explicador leva uns cinco minutos.'
                  : share < 100
                    ? 'Você já entende mais de economia do que a maioria das manchetes deixa parecer.'
                    : 'Completo. Agora é com você explicar para os outros.'}
            </p>
          </div>
        </div>

        <section className="explainer-block" aria-labelledby="diaria-prog">
          <h2 id="diaria-prog">
            <span className="explainer-block-icon">
              <Flame aria-hidden="true" size={20} strokeWidth={1.9} />
            </span>
            Pergunta do dia
          </h2>
          <dl className="daily-stats">
            <div>
              <dt>Sequência atual</dt>
              <dd>{p.daily.streak} {p.daily.streak === 1 ? 'dia' : 'dias'}</dd>
            </div>
            <div>
              <dt>Recorde</dt>
              <dd>{p.daily.best} {p.daily.best === 1 ? 'dia' : 'dias'}</dd>
            </div>
            <div>
              <dt>Acertos</dt>
              <dd>
                {p.daily.correct} de {p.daily.answered}
              </dd>
            </div>
          </dl>
          <p className="explainer-related-more">
            <a href={homeHref('#pergunta-do-dia')}>
              Responder a de hoje <ArrowRight aria-hidden="true" size={16} />
            </a>
          </p>
        </section>

        <section className="explainer-block" aria-labelledby="selos">
          <h2 id="selos">
            <span className="explainer-block-icon">
              <Award aria-hidden="true" size={20} strokeWidth={1.9} />
            </span>
            Selos
          </h2>
          <ul className="badge-grid">
            {list.map((b) => (
              <li key={b.id} className={`badge ${b.earned ? 'is-earned' : ''}`}>
                <span className="badge-icon" aria-hidden="true">
                  {b.earned ? <Trophy size={22} strokeWidth={1.8} /> : <Lock size={20} strokeWidth={1.8} />}
                </span>
                <span className="badge-body">
                  <strong>{b.title}</strong>
                  <span>{b.earned ? 'Conquistado' : b.how}</span>
                </span>
                <span className="sr-only">{b.earned ? '(conquistado)' : '(ainda não)'}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="explainer-block" aria-labelledby="trilha-prog">
          <h2 id="trilha-prog">Trilha "Economia do zero"</h2>
          <ul className="progress-list">
            {BASIC_LESSONS.map((l) => {
              const ok = p.lessons.includes(l.id);
              return (
                <li key={l.id} className={ok ? 'is-done' : ''}>
                  {ok ? <CircleCheck aria-hidden="true" size={18} /> : <Circle aria-hidden="true" size={18} />}
                  <a href={homeHref(`#licao-${l.id}`)}>{l.title}</a>
                  <span className="sr-only">{ok ? '(concluída)' : '(pendente)'}</span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="explainer-block" aria-labelledby="exp-prog">
          <h2 id="exp-prog">Explicadores</h2>
          <ul className="progress-list">
            {EXPLAINERS.map((e) => {
              const ok = readSet.has(e.slug);
              const score = p.quizzes[e.slug];
              return (
                <li key={e.slug} className={ok ? 'is-done' : ''}>
                  {ok ? <CircleCheck aria-hidden="true" size={18} /> : <Circle aria-hidden="true" size={18} />}
                  <a href={explainerHref(e.slug)}>{e.title}</a>
                  {score !== undefined && (
                    <span className="progress-note">
                      teste: {score}/{e.quiz.length}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="explainer-block" aria-labelledby="jogos-prog">
          <h2 id="jogos-prog">Jogos e ferramentas</h2>
          <ul className="progress-list">
            {games.map((g) => (
              <li key={g.label} className={g.done ? 'is-done' : ''}>
                {g.done ? <CircleCheck aria-hidden="true" size={18} /> : <Circle aria-hidden="true" size={18} />}
                <a href={g.href}>{g.label}</a>
                {g.note && <span className="progress-note">{g.note}</span>}
              </li>
            ))}
          </ul>
        </section>

        <section className="explainer-sources" aria-labelledby="apagar">
          <h2 id="apagar">Começar de novo</h2>
          <p className="sim-disclaimer">Apaga a trilha, os testes, os explicadores lidos e os jogos deste navegador.</p>
          {confirming ? (
            <div className="sim-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  clearProgress();
                  setP(readProgress());
                  setConfirming(false);
                }}
              >
                Sim, apagar tudo
              </button>
              <button type="button" className="button" onClick={() => setConfirming(false)}>
                Cancelar
              </button>
            </div>
          ) : (
            <button type="button" className="button" onClick={() => setConfirming(true)}>
              Apagar meu progresso
            </button>
          )}
          <p className="explainer-related-more">
            <a href={homeHref('#do-zero')}>
              Ir para a trilha <ArrowRight aria-hidden="true" size={16} />
            </a>
          </p>
        </section>
      </div>
    </main>
  );
};
