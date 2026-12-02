import React from 'react';
import { ArrowRight, ExternalLink, Newspaper } from 'lucide-react';
import { EDITORIAL_SECTIONS } from '../../data/economicContent';
import { EXPLAINERS } from '../../data/explainers';
import { EconomicSectionId } from '../../types/economy';
import { explainersHref } from '../../lib/routes';
import { SectionHead } from '../ui/RangeField';
import { ExplainerCard, useDoneExplainers } from '../explainer/ExplainerCard';

interface DidacticAndAnalysisSectionProps {
  activeSection: EconomicSectionId | 'todas';
  onClearSection: () => void;
}

const NEWSLETTER_URL = 'https://kingsnewsletter.com';

const OFFICIAL_SITES = [
  { href: 'https://www.bcb.gov.br/', label: 'Banco Central do Brasil' },
  { href: 'https://www.ibge.gov.br/', label: 'IBGE' },
  { href: 'https://www.tesourotransparente.gov.br/', label: 'Tesouro Transparente' },
];

export const DidacticAndAnalysisSection: React.FC<DidacticAndAnalysisSectionProps> = ({
  activeSection,
  onClearSection,
}) => {
  const topic = EDITORIAL_SECTIONS.find((sec) => sec.id === activeSection);
  const done = useDoneExplainers();
  const guides = topic ? EXPLAINERS.filter((g) => g.sectionId === activeSection) : EXPLAINERS;

  return (
    <section id="guias" className="band" aria-labelledby="guias-title">
      <div className="wrap">
        <SectionHead id="guias-title" title="Explicadores" icon={Newspaper}>
          Cada explicador tem página própria: uma frase, uma analogia, os números oficiais,
          o que muda pra você, um mito derrubado e um teste de três perguntas.
        </SectionHead>

        {topic && (
          <p className="filter-note">
            Mostrando os explicadores de <strong>{topic.shortTitle}</strong>.{' '}
            <button type="button" className="link-button" onClick={onClearSection}>
              Mostrar todos
            </button>
          </p>
        )}

        <div className="stories-layout">
          {guides.length > 0 ? (
            <div className="stories-column">
              <div className="stories m-carousel">
                {guides.map((guide) => (
                  <ExplainerCard key={guide.slug} explainer={guide} score={done[guide.slug]} />
                ))}
              </div>
              <p className="explainer-related-more">
                <a href={explainersHref()}>
                  Todos os explicadores <ArrowRight aria-hidden="true" size={16} />
                </a>
              </p>
            </div>
          ) : (
            <p className="empty-state">
              Ainda não há explicador sobre {topic?.shortTitle}. Comece pela trilha “Economia do
              zero”, que cobre o básico de todos os temas.{' '}
              <button type="button" className="link-button" onClick={onClearSection}>
                Ver todos os explicadores
              </button>
            </p>
          )}

          <aside className="news-box" aria-labelledby="noticias-title">
            <h3 id="noticias-title">
              <Newspaper aria-hidden="true" size={20} /> As notícias do dia
            </h3>
            <p>
              O que aconteceu na economia hoje está na King's Newsletter. Aqui você entende o
              que aquilo significa.
            </p>
            <a
              className="button button-primary button-small"
              href={NEWSLETTER_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ler a King's Newsletter
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
            <p>Comunicados oficiais, direto na fonte:</p>
            <ul>
              {OFFICIAL_SITES.map((site) => (
                <li key={site.href}>
                  <a href={site.href} target="_blank" rel="noopener noreferrer">
                    {site.label}
                    <ExternalLink aria-hidden="true" size={14} />
                    <span className="sr-only"> (abre em nova aba)</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
};
