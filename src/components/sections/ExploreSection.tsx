import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, Award, BookOpen, CandlestickChart, Compass, Gavel, Hourglass, Landmark, MapPinned, Scale, Wallet } from 'lucide-react';
import { budgetSimHref, copomSimHref, pageHref, progressHref, statesHref, timeMachineHref } from '../../lib/routes';
import { SectionHead } from '../ui/RangeField';

const ITEMS: Array<{ href: () => string; icon: LucideIcon; title: string; text: string; tag?: string }> = [
  {
    href: () => pageHref('no-seu-bolso'),
    icon: Wallet,
    title: 'No seu bolso',
    text: 'Calcule sua inflação pessoal, a parcela de um financiamento e o juro real de um investimento.',
  },
  {
    href: () => timeMachineHref(),
    icon: Hourglass,
    title: 'Máquina do tempo do real',
    text: 'Quanto valeria hoje um dinheiro de 1994, 2002 ou 2010? Corrija pela inflação e compare com o salário mínimo.',
    tag: 'Novo',
  },
  {
    href: () => statesHref(),
    icon: MapPinned,
    title: 'Brasil por estado',
    text: 'Mapa com o desemprego de cada estado e a inflação nas áreas pesquisadas pelo IBGE.',
    tag: 'Novo',
  },
  {
    href: () => copomSimHref(),
    icon: Gavel,
    title: 'Você é o Copom',
    text: 'Decida a Selic em oito reuniões e tente levar a inflação à meta sem derrubar o emprego.',
    tag: 'Jogo',
  },
  {
    href: () => budgetSimHref(),
    icon: Scale,
    title: 'Adivinhe o orçamento',
    text: 'Para onde vai o dinheiro do governo federal? Chute e compare com os números oficiais.',
    tag: 'Jogo',
  },
  {
    href: () => pageHref('mercados'),
    icon: CandlestickChart,
    title: 'Moedas e bolsa',
    text: 'Dólar, euro, libra, bitcoin e as ações mais negociadas da B3, explicados.',
  },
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
    href: () => progressHref(),
    icon: Award,
    title: 'Meu progresso',
    text: 'O que você já leu, testou e jogou, e os selos que conquistou.',
  },
];

/** Atalhos para as páginas próprias e os jogos, no fim da página inicial. */
export const ExploreSection: React.FC = () => (
  <section id="explorar" className="band band-raised" aria-labelledby="explorar-title">
    <div className="wrap">
      <SectionHead id="explorar-title" title="Para explorar" icon={Compass}>
        Calculadoras, jogos e referências, cada um na sua página.
      </SectionHead>
      <ul className="explore-grid m-carousel">
        {ITEMS.map(({ href, icon: Icon, title, text, tag }) => (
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
    </div>
  </section>
);
