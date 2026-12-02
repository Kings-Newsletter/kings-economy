import React from 'react';
import { CalendarDays } from 'lucide-react';
import type { AgendaKind } from '../../data/agenda';
import { useAgenda } from '../../lib/agenda';
import { useReleases } from '../../lib/releases';
import { AgendaCard, releaseFor } from '../sections/AgendaSection';

/** "Próximo capítulo": o próximo evento da agenda ligado ao tema do explicador. */
export const NextEvent: React.FC<{ kind: AgendaKind }> = ({ kind }) => {
  const { events } = useAgenda();
  const releases = useReleases();
  const next = events.find((e) => e.kind === kind);
  if (!next) return null;
  return (
    <aside className="explainer-next" aria-labelledby="proximo-capitulo">
      <h2 id="proximo-capitulo">
        <CalendarDays aria-hidden="true" size={20} /> Próximo capítulo
      </h2>
      <AgendaCard event={next} headingLevel="h3" hideLink release={releaseFor(next, releases)} />
    </aside>
  );
};
