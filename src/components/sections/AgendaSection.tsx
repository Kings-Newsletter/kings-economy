import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, BarChart3, Briefcase, CalendarDays, Landmark, ShoppingCart } from 'lucide-react';
import { AGENDA_COPY, type AgendaKind } from '../../data/agenda';
import { dateLabel, useAgenda, weekday, whenLabel, type AgendaEvent } from '../../lib/agenda';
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

/** Um evento da agenda, com o que é e o que observar. Usado na página inicial e nos explicadores. */
export const AgendaCard: React.FC<{ event: AgendaEvent; headingLevel?: 'h3' | 'h4'; hideLink?: boolean }> = ({
  event,
  headingLevel = 'h3',
  hideLink = false,
}) => {
  const copy = AGENDA_COPY[event.kind];
  const Icon = ICONS[event.kind];
  const Heading = headingLevel;
  const when = whenLabel(event);
  const [, m, d] = event.date.split('-').map(Number);
  const link = hideLink
    ? null
    : copy.explainer ? explainerHref(copy.explainer) : copy.anchor ? homeHref(copy.anchor) : null;

  return (
    <article className={`agenda-card is-${event.kind}`}>
      <div className="agenda-date" aria-hidden="true">
        <span className="agenda-day">{d}</span>
        <span className="agenda-month">{MONTHS_SHORT[m - 1]}</span>
      </div>
      <div className="agenda-body">
        <p className="agenda-meta">
          <span className={`agenda-when ${when === 'hoje' || when === 'amanhã' || when === 'acontecendo agora' ? 'is-soon' : ''}`}>
            {when}
          </span>
          <span>
            {weekday(event.date)}, {dateLabel(event)} · {copy.source}
          </span>
        </p>
        <Heading>
          <Icon aria-hidden="true" size={18} strokeWidth={1.9} /> {event.title}
        </Heading>
        <p>{copy.what}</p>
        <p className="agenda-watch">
          <strong>O que observar:</strong> {copy.watch}
        </p>
        {link && (
          <a className="agenda-link" href={link}>
            {copy.explainer ? 'Entender antes' : 'Ver o último dado'} <ArrowRight aria-hidden="true" size={16} />
          </a>
        )}
      </div>
    </article>
  );
};

export const AgendaSection: React.FC = () => {
  const { events, loadingIbge, ibgeFailed } = useAgenda();
  const next = events.slice(0, 4);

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
          observar em cada uma.
        </SectionHead>

        {next.length === 0 && loadingIbge ? (
          <div className="agenda-list" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height="9rem" radius="var(--raio)" className="agenda-skeleton" />
            ))}
          </div>
        ) : (
          <div className="agenda-list">
            {next.map((e) => (
              <AgendaCard key={`${e.kind}-${e.date}`} event={e} />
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
