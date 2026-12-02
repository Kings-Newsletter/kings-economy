import React, { useState } from 'react';
import { CircleCheck, CircleX, RotateCcw, Trophy } from 'lucide-react';
import type { QuizQuestion } from '../../data/explainers';
import { progressHref } from '../../lib/routes';
import { ShareButton } from '../ui/ShareButton';
import { findExplainer } from '../../data/explainers';

const DONE_KEY = 'ke-explicadores-v1';

/** Explicadores cujo teste o leitor já terminou, guardados no navegador. */
export const readDoneExplainers = (): Record<string, number> => {
  try {
    const raw = localStorage.getItem(DONE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const saveDone = (slug: string, score: number) => {
  try {
    const all = readDoneExplainers();
    all[slug] = Math.max(all[slug] ?? 0, score);
    localStorage.setItem(DONE_KEY, JSON.stringify(all));
  } catch {
    /* sem armazenamento: o resultado vale só para esta visita */
  }
};

const VERDICTS = [
  'Vale reler a parte "Como funciona" e tentar de novo. Ninguém nasce sabendo economia.',
  'Começo de conversa. Releia o mito ou fato e tente de novo.',
  'Quase lá. Mais uma lida e você explica isso no almoço de domingo.',
  'Gabaritou. Você já entende isso melhor do que muita manchete por aí.',
];

export const ExplainerQuiz: React.FC<{ slug: string; questions: QuizQuestion[] }> = ({ slug, questions }) => {
  const [answers, setAnswers] = useState<Array<number | null>>(() => questions.map(() => null));
  const answered = answers.filter((a) => a !== null).length;
  const score = answers.filter((a, i) => a === questions[i].correctIndex).length;
  const finished = answered === questions.length;

  const choose = (qi: number, oi: number) => {
    if (answers[qi] !== null) return;
    const next = answers.map((a, i) => (i === qi ? oi : a));
    setAnswers(next);
    if (next.every((a) => a !== null)) {
      saveDone(slug, next.filter((a, i) => a === questions[i].correctIndex).length);
    }
  };

  return (
    <div className="explainer-quiz">
      <p className="explainer-quiz-progress" aria-live="polite">
        {finished
          ? `Você acertou ${score} de ${questions.length}.`
          : `${answered} de ${questions.length} respondidas`}
      </p>

      {questions.map((q, qi) => {
        const answer = answers[qi];
        const right = answer === q.correctIndex;
        return (
          <fieldset className="quiz" key={q.question}>
            <legend>
              <span className="explainer-quiz-num">{qi + 1}</span> {q.question}
            </legend>
            <div className="quiz-options">
              {q.options.map((opt, oi) => {
                const state =
                  answer === null ? '' : oi === q.correctIndex ? 'is-right' : oi === answer ? 'is-wrong' : '';
                return (
                  <button
                    key={opt}
                    type="button"
                    className={`quiz-option ${state}`}
                    aria-pressed={answer === oi}
                    disabled={answer !== null && answer !== oi && oi !== q.correctIndex}
                    onClick={() => choose(qi, oi)}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="quiz-feedback" aria-live="polite">
              {answer !== null && (
                <p className={right ? 'is-right' : 'is-wrong'}>
                  {right ? <CircleCheck aria-hidden="true" size={20} /> : <CircleX aria-hidden="true" size={20} />}
                  <span>
                    <strong>{right ? 'Isso mesmo.' : 'Ainda não.'}</strong> {q.why}
                  </span>
                </p>
              )}
            </div>
          </fieldset>
        );
      })}

      {finished && (
        <div className={`explainer-quiz-result ${score === questions.length ? 'is-perfect' : ''}`}>
          <Trophy aria-hidden="true" size={26} strokeWidth={1.8} />
          <p>
            <strong>
              {score} de {questions.length}.
            </strong>{' '}
            {VERDICTS[Math.min(score, VERDICTS.length - 1)]}
          </p>
          <button
            type="button"
            className="button button-small"
            onClick={() => setAnswers(questions.map(() => null))}
          >
            <RotateCcw aria-hidden="true" size={16} /> Refazer
          </button>
          <a className="button button-small" href={progressHref()}>
            Ver meus selos
          </a>
          <ShareButton
            card={{
              kicker: 'Teste do explicador',
              big: `${score} de ${questions.length}`,
              detail: `Acertei ${score} de ${questions.length} no teste "${findExplainer(slug)?.title ?? 'King\'s Economy'}". E você?`,
              path: `/economy/explica/${slug}`,
              fileName: `kings-economy-teste-${slug}`,
            }}
          />
        </div>
      )}
    </div>
  );
};
