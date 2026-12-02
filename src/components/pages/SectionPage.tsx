import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Gavel, Hourglass, Scale } from 'lucide-react';
import type { PageSlug } from '../../lib/routes';
import { budgetSimHref, copomSimHref, homeHref, timeMachineHref } from '../../lib/routes';
import { useIndicators } from '../../lib/useIndicators';
import { useMarket } from '../../lib/marketData';
import { MarketsSection } from '../sections/MarketsSection';
import { EconomiaNoBolso } from '../sections/EconomiaNoBolso';
import { ChartsAndComparator } from '../sections/ChartsAndComparator';
import { PublicMoneySection } from '../sections/PublicMoneySection';
import { GlossarySection } from '../sections/GlossarySection';

/** Título de cada página própria (o <title> da pré-renderização usa o mesmo texto). */
export const PAGE_TITLES: Record<PageSlug, { title: string; description: string }> = {
  mercados: {
    title: 'Moedas e bolsa',
    description: 'Dólar, euro, libra e bitcoin em reais e as ações mais negociadas da B3, com o preço de cada uma explicado em linguagem simples.',
  },
  'no-seu-bolso': {
    title: 'No seu bolso: calculadoras de inflação e juros',
    description: 'Calcule sua inflação pessoal, o reajuste de uma despesa, a parcela de um financiamento e o juro real de um investimento.',
  },
  'dinheiro-publico': {
    title: 'Dinheiro público: o limite de gastos do governo',
    description: 'Como funciona o arcabouço fiscal, quanto o governo pode gastar a mais por ano e por que quase todo o orçamento já tem destino.',
  },
  glossario: {
    title: 'Glossário de economia',
    description: 'Selic, IPCA, PIB, spread, juro real e outros termos do noticiário econômico explicados em uma frase, com exemplo do dia a dia.',
  },
};

const Crumb: React.FC<{ label: string }> = ({ label }) => (
  <div className="wrap">
    <nav className="breadcrumb section-page-crumb" aria-label="Você está em">
      <a href={homeHref('#topo')}>
        <ArrowLeft aria-hidden="true" size={16} /> Início
      </a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{label}</span>
    </nav>
  </div>
);

const MarketsPage: React.FC = () => {
  const market = useMarket();
  return <MarketsSection market={market} titleAs="h1" />;
};

const PocketPage: React.FC = () => {
  const readings = useIndicators();
  return (
    <>
      <EconomiaNoBolso titleAs="h1" />
      <ChartsAndComparator readings={readings} />
    </>
  );
};

/** Chamada para um simulador ao fim da página. */
const SimTeaser: React.FC<{ href: string; title: string; text: string; icon: 'copom' | 'budget' | 'time'; cta?: string }> = ({
  href,
  title,
  text,
  icon,
  cta = 'Jogar',
}) => {
  const Icon = icon === 'copom' ? Gavel : icon === 'time' ? Hourglass : Scale;
  return (
    <div className="wrap">
      <aside className="sim-cta section-page-cta">
        <Icon aria-hidden="true" size={26} strokeWidth={1.8} />
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <a className="button button-primary" href={href}>
          {cta} <ArrowRight aria-hidden="true" size={16} />
        </a>
      </aside>
    </div>
  );
};

export const SectionPage: React.FC<{ slug: PageSlug }> = ({ slug }) => {
  const meta = PAGE_TITLES[slug];
  useEffect(() => {
    document.title = `${meta.title} | King's Economy`;
  }, [meta.title]);

  return (
    <main id="main" tabIndex={-1} className="section-page">
      <Crumb label={meta.title} />
      {slug === 'mercados' && <MarketsPage />}
      {slug === 'no-seu-bolso' && (
        <>
          <PocketPage />
          <SimTeaser
            href={timeMachineHref()}
            icon="time"
            title="Máquina do tempo do real"
            text="Quanto valeria hoje um dinheiro de outra época? Corrija pela inflação desde 1994."
            cta="Abrir"
          />
          <SimTeaser
            href={copomSimHref()}
            icon="copom"
            title="Agora do outro lado do balcão: seja o Copom"
            text="Você já viu o efeito dos juros no seu bolso. Agora decida a Selic em oito reuniões."
          />
        </>
      )}
      {slug === 'dinheiro-publico' && (
        <>
          <PublicMoneySection titleAs="h1" />
          <SimTeaser
            href={budgetSimHref()}
            icon="budget"
            title="Adivinhe para onde vai o orçamento"
            text="Distribua 100% das despesas do governo federal entre seis grupos e compare com os números oficiais."
          />
        </>
      )}
      {slug === 'glossario' && <GlossarySection titleAs="h1" />}
    </main>
  );
};
