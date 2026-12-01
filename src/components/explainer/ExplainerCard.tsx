import React, { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, CircleCheck, Clock, Layers, Sprout, Star } from 'lucide-react';
import type { Explainer } from '../../data/explainers';
import { EDITORIAL_SECTIONS } from '../../data/economicContent';
import { SECTION_ICONS } from '../../lib/icons';
import { explainerHref } from '../../lib/routes';
import { readDoneExplainers } from './ExplainerQuiz';

export const LEVELS: Record<Explainer['level'], { label: string; icon: LucideIcon; tone: string }> = {
  Iniciante: { label: 'Para iniciantes', icon: Sprout, tone: 'is-start' },
  Essencial: { label: 'Essencial', icon: Star, tone: 'is-core' },
  Intermediário: { label: 'Intermediário', icon: Layers, tone: 'is-mid' },
};

/** Resultado dos testes já feitos; lido depois de montar, para não divergir da pré-renderização. */
export const useDoneExplainers = () => {
  const [done, setDone] = useState<Record<string, number>>({});
  useEffect(() => setDone(readDoneExplainers()), []);
  return done;
};

export const ExplainerCard: React.FC<{ explainer: Explainer; score?: number; headingLevel?: 'h2' | 'h3' }> = ({
  explainer,
  score,
  headingLevel = 'h3',
}) => {
  const level = LEVELS[explainer.level];
  const LevelIcon = level.icon;
  const topic = EDITORIAL_SECTIONS.find((s) => s.id === explainer.sectionId);
  const TopicIcon = SECTION_ICONS[explainer.sectionId];
  const Heading = headingLevel;

  return (
    <article className="story explainer-card">
      <p className="story-labels">
        <span className={`level ${level.tone}`}>
          <LevelIcon aria-hidden="true" size={14} strokeWidth={2.2} /> {level.label}
        </span>
        {topic && (
          <span className="story-topic">
            <TopicIcon aria-hidden="true" size={14} /> {topic.shortTitle}
          </span>
        )}
        {score !== undefined && (
          <span className="explainer-done">
            <CircleCheck aria-hidden="true" size={14} /> Teste feito: {score}/{explainer.quiz.length}
          </span>
        )}
      </p>
      <Heading>
        <a href={explainerHref(explainer.slug)} className="explainer-card-link">
          {explainer.title}
        </a>
      </Heading>
      <p className="story-summary">{explainer.description}</p>
      <p className="story-meta">
        <Clock aria-hidden="true" size={15} /> {explainer.readingMinutes} min de leitura
        <span className="explainer-card-go" aria-hidden="true">
          Ler <ArrowRight size={16} />
        </span>
      </p>
    </article>
  );
};
