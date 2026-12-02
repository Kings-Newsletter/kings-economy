import React, { useEffect } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CandlestickChart,
  Gavel,
  Hourglass,
  Landmark,
  MapPinned,
  Scale,
  Wallet,
} from 'lucide-react';
import {
  budgetSimHref,
  copomSimHref,
  homeHref,
  pageHref,
  progressHref,
  statesHref,
  timeMachineHref,
} from '../../lib/routes';

interface Item {
  href: () => string;
  icon: LucideIcon;
  title: string;
  text: string;
  tag?: string;
}

export const GROUPS: Array<{ id: string; title: string; lede: string; items: Item[] }> = [
  {
    id: 'jogos',
    title: 'Jogue',
    lede: 'Aprenda decidindo: cada jogo termina com o que aconteceu de verdade.',
    items: [
      {
        href: copomSimHref,
        icon: Gavel,
        title: 'Você é o Copom',
        text: 'Decida a Selic em oito reuniões e tente levar a inflação à meta sem derrubar o emprego.',
        tag: 'Jogo',
      },
      {
        href: budgetSimHref,
        icon: Scale,
        title: 'Adivinhe o orçamento',
        text: 'Para onde vai o dinheiro do governo federal? Chute e compare com os números oficiais.',
        tag: 'Jogo',
      },
    ],
  },
  {
    id: 'ferramentas',
    title: 'Calcule e compare',
    lede: 'Ferramentas com dados oficiais, atualizados quando você abre a página.',
    items: [
      {
        href: () => pageHref('no-seu-bolso'),
        icon: Wallet,
        title: 'No seu bolso',
        text: 'Calcule sua inflação pessoal, a parcela de um financiamento e o juro real de um investimento.',
      },
      {
        href: timeMachineHref,
        icon: Hourglass,
        title: 'Máquina do tempo do real',
        text: 'Quanto valeria hoje um dinheiro de 1994, 2002 ou 2010? Corrija pela inflação e compare com o salário mínimo.',
      },
      {
        href: statesHref,
        icon: MapPinned,
        title: 'Brasil por estado',
        text: 'Mapa com o desemprego de cada estado e a inflação nas áreas pesquisadas pelo IBGE.',
      },
      {
        href: () => pageHref('mercados'),
        icon: CandlestickChart,
        title: 'Moedas e bolsa',
        text: 'Dólar, euro, libra, bitcoin e as ações mais negociadas da B3, explicados.',
      },
    ],
  },
  {
    id: 'consulta',
    title: 'Consulte',
    lede: 'Para quando o noticiário usa uma palavra que ninguém explicou.',
    items: [
      {
        href: () => pageHref('dinheiro-publico'),
        icon: Landmark,
        title: 'Dinheiro público',
        text: 'Como funciona o limite de gastos do governo e quanto ele pode crescer por ano.',
      },
      {
        href: () => pageHref('glossario'),
        icon: BookOpen,
        title: 'Glossário',
        text: 'Os termos do noticiário econômico em uma frase, com exemplo do dia a dia.',
      },
      {
        href: progressHref,
        icon: Award,
        title: 'Meu progresso',
        text: 'O que você já leu, testou e jogou, e os selos que conquistou.',
      },
    ],
  },
];

/** Página própria com as calculadoras, os jogos e as referências (/economy/explorar). */
export const ExplorePage: React.FC = () => {
  useEffect(() => {
    document.title = "Explorar: jogos, calculadoras e referências | King's Economy";
  }, []);

  return (
    <main id="main" tabIndex={-1} className="explainer-page explore-page">
      <div className="wrap explainer-wrap">
        <nav className="breadcrumb" aria-label="Você está em">
          <a href={homeHref('#topo')}>
            <ArrowLeft aria-hidden="true" size={16} /> Início
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Explorar</span>
        </nav>

        <header className="explainer-head">
          <h1>Explorar</h1>
          <p className="explainer-index-lede">
            Jogos, calculadoras e referências, cada um na sua página. Escolha por onde começar.
          </p>
        </header>

        {GROUPS.map((g) => (
          <section key={g.id} className="explore-group" aria-labelledby={`explorar-${g.id}`}>
            <h2 id={`explorar-${g.id}`}>{g.title}</h2>
            <p className="explore-group-lede">{g.lede}</p>
            <ul className="explore-grid">
              {g.items.map(({ href, icon: Icon, title, text, tag }) => (
                <li key={title}>
                  <a className="explore-card" href={href()}>
                    <span className="explore-icon" aria-hidden="true">
                      <Icon size={22} strokeWidth={1.8} />
                    </span>
                    <span className="explore-body">
                      <span className="explore-title">
                        {title}
                        {tag && <span className="explore-tag">{tag}</span>}
                      </span>
                      <span className="explore-text">{text}</span>
                    </span>
                    <ArrowRight aria-hidden="true" size={18} className="explore-arrow" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
};
