import React, { useEffect, useState } from 'react';
import { ArrowRight, CircleCheck, CircleX, Flame, Sparkles } from 'lucide-react';
import { todayIso } from '../../lib/agenda';
import { answerDaily, dailyStats, questionFor, readDaily, type DailyLog } from '../../lib/daily';
import { explainerHref, homeHref, progressHref } from '../../lib/routes';
import { ShareButton } from '../ui/ShareButton';

const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(`${iso}T12:00:00Z`)
  );

const streakText = (n: number) => (n === 1 ? '1 dia seguido' : `${n} dias seguidos`);

/**
 * Pergunta do dia, na página inicial. A pergunta depende da data do leitor, então só aparece
 * depois que a página abre no navegador (a versão pré-renderizada mostra o espaço reservado).
 */
export const DailyQuestion: React.FC = () => {
  const [today, setToday] = useState<string | null>(null);
  const [log, setLog] = useState<DailyLog>({ days: {} });

  useEffect(() => {
    setToday(todayIso());
    setLog(readDaily());
  }, []);

  if (!today) {
    return (
      <section id="pergunta-do-dia" className="band daily-band" aria-label="Pergunta do dia">
        <div className="wrap">
          <div className="daily-card is-loading" aria-hidden="true" />
        </div>
      </section>
    );
  }

  const q = questionFor(today);
  const answer = log.days[today];
  const stats = dailyStats(log, today);
  const learnHref = q.source.kind === 'explainer' ? explainerHref(q.source.slug) : homeHref(`#licao-${q.source.id}`);

  return (
    <section id="pergunta-do-dia" className="band daily-band" aria-labelledby="daily-title">
      <div className="wrap">
        <div className={`daily-card${answer ? ' is-answered' : ''}`}>
          <header className="daily-head">
            <p className="daily-kicker">
              <Sparkles aria-hidden="true" size={16} /> Pergunta do dia
              <span className="daily-date">{dayLabel(today)}</span>
            </p>
            {stats.streak > 0 && (
              <p className="daily-streak" title={`Recorde: ${streakText(stats.best)}`}>
                <Flame aria-hidden="true" size={18} /> {streakText(stats.streak)}
              </p>
            )}
          </header>

          <fieldset className="quiz daily-quiz">
            <legend id="daily-title">{q.question}</legend>
            <div className="quiz-options">
              {q.options.map((opt, oi) => {
                const state = !answer ? '' : oi === q.correctIndex ? 'is-right' : oi === answer.choice ? 'is-wrong' : '';
                return (
                  <button
                    key={opt}
                    type="button"
                    className={`quiz-option ${state}`}
                    aria-pressed={answer ? answer.choice === oi : false}
                    disabled={Boolean(answer) && answer.choice !== oi && oi !== q.correctIndex}
                    onClick={() => !answer && setLog(answerDaily(today, oi))}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="quiz-feedback" aria-live="polite">
              {answer && (
                <p className={answer.correct ? 'is-right' : 'is-wrong'}>
                  {answer.correct ? <CircleCheck aria-hidden="true" size={20} /> : <CircleX aria-hidden="true" size={20} />}
                  <span>
                    <strong>{answer.correct ? 'Isso mesmo.' : 'Ainda não.'}</strong> {q.why}
                  </span>
                </p>
              )}
            </div>
          </fieldset>

          {answer ? (
            <div className="daily-after">
              <p className="daily-note">
                {stats.streak > 1
                  ? `Sua sequência está em ${streakText(stats.streak)}. Volte amanhã para não perder.`
                  : 'Amanhã tem outra. Responda todo dia para começar uma sequência.'}{' '}
                Você acertou {stats.correct} de {stats.answered} até agora.
              </p>
              <div className="daily-actions">
                <a className="button button-small" href={learnHref}>
                  {q.source.kind === 'explainer' ? 'Entenda' : 'Ler a lição'}: {q.source.title}{' '}
                  <ArrowRight aria-hidden="true" size={16} />
                </a>
                <a className="button button-small" href={progressHref()}>
                  Meus selos
                </a>
                <ShareButton
                  card={{
                    kicker: 'Pergunta do dia',
                    big: stats.streak > 1 ? streakText(stats.streak) : answer.correct ? 'Acertei' : 'Respondi',
                    detail: `"${q.question}" Responda também no King's Economy.`,
                    path: '/economy/',
                    fileName: `kings-economy-pergunta-${today}`,
                  }}
                />
              </div>
            </div>
          ) : (
            <p className="daily-note">Uma pergunta por dia, a mesma para todo mundo. Responda para manter sua sequência.</p>
          )}
        </div>
      </div>
    </section>
  );
};
