import React, { useEffect, useRef } from 'react';
import { ArrowDown, ChevronDown, LayoutGrid, X } from 'lucide-react';
import { EDITORIAL_SECTIONS } from '../../data/economicContent';
import { EconomicSectionId } from '../../types/economy';
import { SECTION_ICONS } from '../../lib/icons';
import { SectionHead } from '../ui/RangeField';

interface EditorialSectionsGridProps {
  activeSection: EconomicSectionId | 'todas';
  onSelectSection: (section: EconomicSectionId | 'todas') => void;
}

type Section = (typeof EDITORIAL_SECTIONS)[number];

/** Painel do tema escolhido: o que se acompanha, o efeito no bolso e quem publica. */
const TopicFocus: React.FC<{ selected: Section; onClose: () => void }> = ({ selected, onClose }) => {
  const SelectedIcon = SECTION_ICONS[selected.id];
  return (
    <article className="topic-focus" key={selected.id}>
      <div className="topic-focus-head">
        <SelectedIcon aria-hidden="true" size={28} strokeWidth={1.6} />
        <div>
          <h3>{selected.title}</h3>
          <p>{selected.subtitle}</p>
        </div>
        <button
          type="button"
          className="button button-small"
          onClick={onClose}
        >
          <X aria-hidden="true" size={16} /> Ver todos os temas
        </button>
      </div>
      <dl className="facts facts-3">
        <div>
          <dt>O que se acompanha</dt>
          <dd>{selected.whatIsMeasured}</dd>
        </div>
        <div>
          <dt>O efeito no seu bolso</dt>
          <dd>{selected.dailyImpact}</dd>
        </div>
        <div>
          <dt>Quem publica os dados</dt>
          <dd>{selected.officialSource}</dd>
          <dd className="tag-row">
            {selected.relatedIndicators.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </dd>
        </div>
      </dl>
      <p className="topic-focus-jump">
        <a href="#indicadores">
          Ver os indicadores deste tema <ArrowDown aria-hidden="true" size={16} />
        </a>
        <a href="#guias">
          Explicadores deste tema <ArrowDown aria-hidden="true" size={16} />
        </a>
      </p>
    </article>
  );
};

export const EditorialSectionsGrid: React.FC<EditorialSectionsGridProps> = ({
  activeSection,
  onSelectSection,
}) => {
  const selected = EDITORIAL_SECTIONS.find((sec) => sec.id === activeSection);
  const blockRef = useRef<HTMLDivElement>(null);
  const userPicked = useRef(false);

  // Depois de um toque, leva a vista até o conteúdo do tema: no celular, o próprio tema
  // aberto; em telas largas, o painel abaixo da grade. Só rola se ele estiver fora da tela.
  useEffect(() => {
    if (!userPicked.current || activeSection === 'todas') return;
    userPicked.current = false;
    const narrow = window.matchMedia('(max-width: 600px)').matches;
    const target = narrow ? document.getElementById(`tema-${activeSection}`) : blockRef.current;
    if (!target) return;
    const r = target.getBoundingClientRect();
    const visible = r.top >= 80 && r.top < window.innerHeight * 0.6;
    if (!visible) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }, [activeSection]);

  const pick = (id: EconomicSectionId | 'todas') => {
    userPicked.current = true;
    onSelectSection(id);
  };

  return (
    <section id="temas" className="band" aria-labelledby="temas-title">
      <div className="wrap">
        <SectionHead id="temas-title" title="Temas da economia" icon={LayoutGrid}>
          Escolha o assunto que mais interessa a você. Os indicadores e os explicadores logo
          abaixo passam a mostrar só o que tem a ver com ele.
        </SectionHead>

        <ul className="topic-grid" aria-label="Temas">
          {EDITORIAL_SECTIONS.map((sec) => {
            const Icon = SECTION_ICONS[sec.id];
            return (
              <li key={sec.id} id={`tema-${sec.id}`}>
                <button
                  type="button"
                  className="topic-tile"
                  aria-pressed={activeSection === sec.id}
                  aria-expanded={activeSection === sec.id}
                  onClick={() => pick(activeSection === sec.id ? 'todas' : sec.id)}
                >
                  <span className="topic-tile-icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.75} />
                  </span>
                  <strong>{sec.shortTitle}</strong>
                  <span>{sec.keyQuestion}</span>
                  <ChevronDown aria-hidden="true" size={18} className="topic-tile-chevron" />
                </button>
                {/* Celular: o conteúdo abre logo abaixo do tema tocado, como um acordeão. */}
                {activeSection === sec.id && selected && (
                  <div className="topic-focus-inline">
                    <TopicFocus selected={selected} onClose={() => onSelectSection('todas')} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {/* Telas largas: o painel aparece abaixo da grade e a página rola até ele. */}
        <div aria-live="polite" className="topic-focus-block" ref={blockRef}>
          {selected && <TopicFocus selected={selected} onClose={() => onSelectSection('todas')} />}
        </div>
      </div>
    </section>
  );
};
