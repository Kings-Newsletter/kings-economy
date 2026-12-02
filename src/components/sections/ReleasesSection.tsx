import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, BarChart3, Briefcase, Landmark, Megaphone, ShoppingCart } from 'lucide-react';
import { AGENDA_COPY, type AgendaKind } from '../../data/agenda';
import { isFresh, releasedLabel, useReleases, type Release } from '../../lib/releases';
import { explainerHref } from '../../lib/routes';
import { SectionHead } from '../ui/RangeField';
import { Skeleton } from '../ui/Skeleton';

const META: Record<AgendaKind, { title: string; icon: LucideIcon }> = {
  ipca: { title: 'Inflação (IPCA)', icon: ShoppingCart },
  pib: { title: 'PIB', icon: BarChart3 },
  pnad: { title: 'Desemprego', icon: Briefcase },
  copom: { title: 'Selic (Copom)', icon: Landmark },
};

/** O último dado de um indicador, com a explicação escrita a partir dos números. */
export const ReleaseCard: React.FC<{ release: Release; hideLink?: boolean; headingLevel?: 'h3' | 'h4' }> = ({
  release,
  hideLink = false,
  headingLevel = 'h3',
}) => {
  const { title, icon: Icon } = META[release.kind];
  const explainer = AGENDA_COPY[release.kind].explainer;
  const fresh = isFresh(release);
  const Heading = headingLevel;
  return (
    <article className={`release-card ${fresh ? 'is-fresh' : ''}`}>
      <header className="release-head">
        <Heading>
          <Icon aria-hidden="true" size={18} strokeWidth={1.9} /> {title}
        </Heading>
        {fresh && <span className="release-new">Novo</span>}
      </header>
      <p className="release-period">{release.period}</p>
      <p className="release-figure">
        <strong>{release.headline}</strong>
        <span>{release.headlineNote}</span>
      </p>
      <div className="release-text">
        {release.sentences.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </div>
      <p className="release-foot">
        {release.releasedOn ? `Divulgado em ${releasedLabel(release.releasedOn)} · ` : ''}Fonte: {release.source}
      </p>
      {!hideLink && explainer && (
        <a className="agenda-link" href={explainerHref(explainer)}>
          Entenda o indicador <ArrowRight aria-hidden="true" size={16} />
        </a>
      )}
    </article>
  );
};

const ORDER: AgendaKind[] = ['ipca', 'copom', 'pib', 'pnad'];

export const ReleasesSection: React.FC = () => {
  const releases = useReleases();
  const ready = ORDER.map((k) => releases[k]);
  // Os divulgados na última semana vêm primeiro.
  const cards = ORDER.flatMap((k) => (releases[k].status === 'ok' ? [releases[k].data] : [])).sort(
    (a, b) => Number(isFresh(b)) - Number(isFresh(a))
  );
  const loading = ready.some((r) => r.status === 'loading');
  const allFailed = ready.every((r) => r.status === 'error');

  if (allFailed) return null;

  return (
    <section id="saiu-o-dado" className="band" aria-labelledby="saiu-title">
      <div className="wrap">
        <SectionHead
          id="saiu-title"
          title="Saiu o dado: o que significa"
          icon={Megaphone}
          summary="o número sozinho diz pouco; comparado com o mês anterior, com a meta e com quem puxou, ele conta uma história."
        >
          O resultado mais recente de cada indicador, explicado a partir dos próprios números
          oficiais. Sem previsão e sem opinião.
        </SectionHead>
        <div className="release-grid">
          {cards.map((r) => (
            <ReleaseCard key={r.kind} release={r} />
          ))}
          {loading &&
            ORDER.filter((k) => releases[k].status === 'loading').map((k) => (
              <Skeleton key={k} height="16rem" radius="var(--raio)" className="agenda-skeleton" />
            ))}
        </div>
      </div>
    </section>
  );
};
