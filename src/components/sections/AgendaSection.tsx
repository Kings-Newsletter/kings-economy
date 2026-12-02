import React, { useEffect } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, BarChart3, Briefcase, CalendarDays, CircleCheck, Clock, Landmark, ShoppingCart } from 'lucide-react';
import { AGENDA_COPY, type AgendaKind } from '../../data/agenda';
import { dateLabel, daysBetween, todayIso, useAgenda, weekday, whenLabel, type AgendaEvent } from '../../lib/agenda';
import { refreshReleases, useReleases, type Release, type ReleasesState } from '../../lib/releases';
import { explainerHref, homeHref } from '../../lib/routes';
import { SectionHead } from '../ui/RangeField';
import { Skeleton } from '../ui/Skeleton';

const ICONS: Record<AgendaKind, LucideIcon> = {
  copom: Landmark,
  ipca: ShoppingCart,
  pib: BarChart3,
  pnad: Briefcase,
};

const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Resultado oficial que corresponde a este evento, se já saiu. */
export const releaseFor = (event: AgendaEvent, releases: ReleasesState): Release | null => {
  const r = releases[event.kind];
  return r.status === 'ok' && r.data.releasedOn === event.end ? r.data : null;
};

/** O evento já aconteceu (ou está no dia) e o resultado deveria estar saindo. */
const isDue = (event: AgendaEvent, today: string) => event.end <= today;

const releasedWhen = (iso: string, today: string) => {
  const n = daysBetween(iso, today);
  return n <= 0 ? 'saiu hoje' : n === 1 ? 'saiu ontem' : `saiu há ${n} dias`;
};

/** O que dizer enquanto o resultado não chega: no dia, ou depois dele. */
const waitingText = (kind: AgendaKind, isPast: boolean) => {
  const tail = 'Este cartão se atualiza sozinho quando o número chegar.';
  if (kind === 'copom')
    return isPast
      ? `A decisão já foi anunciada; a nova Selic entra na série oficial do Banco Central no dia seguinte. ${tail}`
      : `A decisão sai no início da noite do segundo dia (horário de Brasília). ${tail}`;
  return isPast
    ? `O IBGE já divulgou; o número ainda não chegou à base de dados oficial. ${tail}`
    : `O IBGE divulga pela manhã (horário de Brasília). ${tail}`;
};

/**
 * Um evento da agenda. Antes de acontecer: o que é e o que observar. Depois que o resultado
 * oficial sai: o número, a primeira leitura dele e o link para a explicação completa.
 */
export const AgendaCard: React.FC<{
  event: AgendaEvent;
  headingLevel?: 'h3' | 'h4';
  hideLink?: boolean;
  release?: Release | null;
}> = ({ event, headingLevel = 'h3', hideLink = false, release = null }) => {
  const copy = AGENDA_COPY[event.kind];
  const Icon = ICONS[event.kind];
  const Heading = headingLevel;
  const today = todayIso();
  const due = isDue(event, today);
  const when = release ? releasedWhen(event.end, today) : due && event.end < today ? 'aguardando o número' : whenLabel(event);
  const [, m, d] = event.date.split('-').map(Number);
  const link = hideLink
    ? null
    : copy.explainer ? explainerHref(copy.explainer) : copy.anchor ? homeHref(copy.anchor) : null;
  const soon = when === 'hoje' || when === 'amanhã' || when === 'acontecendo agora' || when === 'aguardando o número';

  return (
    <article className={`agenda-card is-${event.kind}${release ? ' is-released' : ''}`}>
      <div className="agenda-date" aria-hidden="true">
        <span className="agenda-day">{d}</span>
        <span className="agenda-month">{MONTHS_SHORT[m - 1]}</span>
      </div>
      <div className="agenda-body">
        <p className="agenda-meta">
          <span className={`agenda-when${release ? ' is-done' : soon ? ' is-soon' : ''}`}>
            {release && <CircleCheck aria-hidden="true" size={14} />}
            {when}
          </span>
          <span>
            {weekday(event.date)}, {dateLabel(event)} · {copy.source}
          </span>
        </p>
        <Heading>
          <Icon aria-hidden="true" size={18} strokeWidth={1.9} /> {event.title}
        </Heading>

        {release ? (
          <>
            <p className="agenda-result">
              <strong>{release.headline}</strong> <span>{release.headlineNote}</span>
            </p>
            <p>{release.sentences[0]}</p>
            <a className="agenda-link" href={homeHref('#saiu-o-dado')}>
              O que significa <ArrowRight aria-hidden="true" size={16} />
            </a>
          </>
        ) : (
          <>
            <p>{copy.what}</p>
            {due ? (
              <p className="agenda-waiting">
                <Clock aria-hidden="true" size={16} /> <span>{waitingText(event.kind, event.end < today)}</span>
              </p>
            ) : null}
            <p className="agenda-watch">
              <strong>O que observar:</strong> {copy.watch}
            </p>
            {link && (
              <a className="agenda-link" href={link}>
                {copy.explainer ? 'Entender antes' : 'Ver o último dado'} <ArrowRight aria-hidden="true" size={16} />
              </a>
            )}
          </>
        )}
      </div>
    </article>
  );
};

const RECHECK_MS = 10 * 60 * 1000;

export const AgendaSection: React.FC = () => {
  const { events, recent, today, loadingIbge, ibgeFailed } = useAgenda();
  const releases = useReleases();

  // Saiu nos últimos 7 dias e já tem resultado: fica no topo, com o número. Os que passaram
  // sem resultado ainda (até 2 dias) aparecem como "aguardando o número".
  const released = recent.filter((e) => releaseFor(e, releases));
  const waiting = today ? recent.filter((e) => !releaseFor(e, releases) && daysBetween(e.end, today) <= 2) : [];
  const upcoming = events.slice(0, 4);
  const list = [...released.slice(-2).reverse(), ...waiting, ...upcoming];

  // Em dia de divulgação, enquanto o resultado não chega, consulta as fontes oficiais de novo
  // a cada 10 minutos (só com a aba visível). Tudo no navegador, sem servidor.
  const pending = today
    ? [...waiting, ...events.filter((e) => isDue(e, today))].filter((e) => !releaseFor(e, releases)).length
    : 0;
  useEffect(() => {
    if (!pending) return;
    let last = 0;
    const check = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < RECHECK_MS - 1000) return;
      last = Date.now();
      void refreshReleases();
    };
    check();
    const timer = setInterval(check, RECHECK_MS);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [pending]);

  return (
    <section id="agenda" className="band" aria-labelledby="agenda-title">
      <div className="wrap">
        <SectionHead
          id="agenda-title"
          title="Agenda: o que vem por aí"
          icon={CalendarDays}
          summary="saber antes o que vai sair, e o que olhar quando sair, é metade do caminho para entender a notícia."
        >
          As próximas decisões e divulgações que mexem com juros, preços e emprego, com o que
          observar em cada uma. Quando o resultado sai, o cartão mostra o número.
        </SectionHead>

        {list.length === 0 && loadingIbge ? (
          <div className="agenda-list" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height="9rem" radius="var(--raio)" className="agenda-skeleton" />
            ))}
          </div>
        ) : (
          <div className="agenda-list">
            {list.map((e) => (
              <AgendaCard key={`${e.kind}-${e.date}`} event={e} release={releaseFor(e, releases)} />
            ))}
          </div>
        )}

        <p className="source-note">
          Datas do Copom: calendário oficial do Banco Central. Datas do IBGE: calendário de
          divulgações do IBGE, consultado ao abrir a página.
          {ibgeFailed && ' O calendário do IBGE não respondeu agora; por isso só aparecem as reuniões do Copom.'}
        </p>
      </div>
    </section>
  );
};
