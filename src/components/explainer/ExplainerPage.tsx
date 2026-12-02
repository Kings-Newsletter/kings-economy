import React, { useEffect } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Clock,
  Cog,
  Gavel,
  ExternalLink,
  Lightbulb,
  ListChecks,
  Newspaper,
  Scale,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { EXPLAINERS, findExplainer, type Explainer } from '../../data/explainers';
import { EDITORIAL_SECTIONS } from '../../data/economicContent';
import { copomSimHref, explainersHref, homeHref } from '../../lib/routes';
import { OneSentence } from '../ui/RangeField';
import { HistoryChart } from './HistoryChart';
import { ExplainerQuiz } from './ExplainerQuiz';
import { ExplainerCard, LEVELS, useDoneExplainers } from './ExplainerCard';
import { NextEvent } from './NextEvent';
import { markExplainerRead } from '../../lib/progress';
import { LatestRelease } from './LatestRelease';
import { ListenButton } from './ListenButton';
import type { AgendaKind } from '../../data/agenda';

/** Evento da agenda ligado a cada explicador. */
const AGENDA_FOR: Record<string, AgendaKind> = { selic: 'copom', 'inflacao-pessoal': 'ipca', pib: 'pib', desemprego: 'pnad' };

const NEWSLETTER_URL = 'https://kingsnewsletter.com';

/** Título de cada bloco: o leitor reconhece a estrutura e sabe onde está. */
const Block: React.FC<{
  id: string;
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  className?: string;
}> = ({ id, icon: Icon, title, children, className = '' }) => (
  <section className={`explainer-block ${className}`} aria-labelledby={id}>
    <h2 id={id}>
      <span className="explainer-block-icon">
        <Icon aria-hidden="true" size={20} strokeWidth={1.9} />
      </span>
      {title}
    </h2>
    {children}
  </section>
);

export const ExplainerPage: React.FC<{ slug: string }> = ({ slug }) => {
  const e = findExplainer(slug);
  const done = useDoneExplainers();
  useEffect(() => {
    document.title = e ? `${e.title} | King's Economy` : "Explicador não encontrado | King's Economy";
    if (e) markExplainerRead(e.slug);
  }, [e]);
  if (!e) return <ExplainerNotFound />;

  const level = LEVELS[e.level];
  const LevelIcon = level.icon;
  const topic = EDITORIAL_SECTIONS.find((s) => s.id === e.sectionId);
  const related = e.related.map(findExplainer).filter((r): r is Explainer => Boolean(r));

  return (
    <main id="main" tabIndex={-1} className="explainer-page">
      <div className="wrap explainer-wrap">
        <nav className="breadcrumb" aria-label="Você está em">
          <a href={explainersHref()}>
            <ArrowLeft aria-hidden="true" size={16} /> Explicadores
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{topic?.shortTitle ?? e.title}</span>
        </nav>

        <header className="explainer-head">
          <p className="story-labels">
            <span className={`level ${level.tone}`}>
              <LevelIcon aria-hidden="true" size={14} strokeWidth={2.2} /> {level.label}
            </span>
            <span className="story-meta">
              <Clock aria-hidden="true" size={15} /> {e.readingMinutes} min de leitura
            </span>
          </p>
          <h1>{e.title}</h1>
          <p className="explainer-updated">Revisado em {e.updatedAt}</p>
          <ListenButton explainer={e} />
        </header>

        <OneSentence>{e.oneLiner.charAt(0).toLowerCase() + e.oneLiner.slice(1)}</OneSentence>

        <nav className="explainer-toc" aria-label="Neste explicador">
          <ol>
            <li><a href="#pense-assim">Pense assim</a></li>
            {e.chart && <li><a href="#numeros">Os números</a></li>}
            <li><a href="#como-funciona">Como funciona</a></li>
            <li><a href="#pra-voce">O que muda pra você</a></li>
            <li><a href="#mito">Mito ou fato</a></li>
            <li><a href="#teste">Teste rápido</a></li>
          </ol>
        </nav>

        <Block id="pense-assim" icon={Lightbulb} title={e.analogy.title} className="is-analogy">
          {e.analogy.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Block>

        {e.chart && (
          <Block id="numeros" icon={BarChart3} title="O que os números mostram">
            <p className="explainer-chart-title">{e.chart.label}</p>
            <HistoryChart chart={e.chart} />
            {AGENDA_FOR[e.slug] && <LatestRelease kind={AGENDA_FOR[e.slug]} />}
          </Block>
        )}

        <Block id="como-funciona" icon={Cog} title="Como funciona">
          <ol className="steps explainer-steps">
            {e.howItWorks.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Block>

        <Block id="pra-voce" icon={Wallet} title="O que muda pra você">
          <ul className="explainer-foryou">
            {e.forYou.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="mito" icon={Scale} title="Mito ou fato">
          <div className="explainer-myth">
            <p className="is-myth">
              <span>Mito</span> <span className="myth-text">{e.myth.myth}</span>
            </p>
            <p className="is-fact">
              <span>Fato</span> {e.myth.fact}
            </p>
          </div>
        </Block>

        <Block id="teste" icon={ListChecks} title="Teste rápido">
          <ExplainerQuiz slug={e.slug} questions={e.quiz} />
        </Block>

        {e.slug === 'selic' && (
          <aside className="sim-cta" aria-labelledby="sim-cta-title">
            <Gavel aria-hidden="true" size={26} strokeWidth={1.8} />
            <div>
              <h2 id="sim-cta-title">Agora é com você: seja o Copom</h2>
              <p>Oito reuniões para levar a inflação à meta sem derrubar o emprego. Começa com os dados de hoje.</p>
            </div>
            <a className="button button-primary" href={copomSimHref()}>
              Jogar <ArrowRight aria-hidden="true" size={16} />
            </a>
          </aside>
        )}

        {AGENDA_FOR[e.slug] && <NextEvent kind={AGENDA_FOR[e.slug]} />}

        <aside className="explainer-newsletter" aria-labelledby="newsletter-cta">
          <Newspaper aria-hidden="true" size={24} strokeWidth={1.8} />
          <div>
            <h2 id="newsletter-cta">Veja isso acontecendo nas notícias</h2>
            <p>
              A King&apos;s Newsletter conta o que aconteceu na economia hoje. Com o que você acabou de
              ler, as manchetes passam a fazer sentido.
            </p>
          </div>
          <a className="button button-primary" href={NEWSLETTER_URL} target="_blank" rel="noopener noreferrer">
            Ler a newsletter <ExternalLink aria-hidden="true" size={16} />
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </aside>

        <section className="explainer-sources" aria-labelledby="fontes">
          <h2 id="fontes">Fontes oficiais</h2>
          <ul>
            {e.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label}
                  <ExternalLink aria-hidden="true" size={14} />
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {related.length > 0 && (
          <section className="explainer-related" aria-labelledby="continue">
            <h2 id="continue">
              <Sparkles aria-hidden="true" size={20} /> Continue aprendendo
            </h2>
            <div className="stories m-carousel">
              {related.map((r) => (
                <ExplainerCard key={r.slug} explainer={r} score={done[r.slug]} />
              ))}
            </div>
            <p className="explainer-related-more">
              <a href={explainersHref()}>
                Todos os explicadores <ArrowRight aria-hidden="true" size={16} />
              </a>
              <a href={homeHref('#do-zero')}>
                Trilha "Economia do zero" <ArrowRight aria-hidden="true" size={16} />
              </a>
            </p>
          </section>
        )}
      </div>
    </main>
  );
};

export const ExplainerIndex: React.FC = () => {
  const done = useDoneExplainers();
  useEffect(() => {
    document.title = "Explicadores | King's Economy";
  }, []);
  const finished = EXPLAINERS.filter((e) => done[e.slug] !== undefined).length;
  return (
    <main id="main" tabIndex={-1} className="explainer-page">
      <div className="wrap explainer-wrap">
        <nav className="breadcrumb" aria-label="Você está em">
          <a href={homeHref('#topo')}>
            <ArrowLeft aria-hidden="true" size={16} /> Início
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Explicadores</span>
        </nav>
        <header className="explainer-head">
          <h1>Explicadores</h1>
          <p className="explainer-index-lede">
            A notícia diz o que aconteceu. O explicador mostra o mecanismo por trás dela: uma
            frase, uma analogia, os números oficiais, o que muda pra você, um mito derrubado e
            um teste de três perguntas.
          </p>
          {finished > 0 && (
            <p className="explainer-index-progress">
              Você já fez o teste de {finished} de {EXPLAINERS.length} explicadores.
            </p>
          )}
        </header>
        <div className="stories explainer-index-grid">
          {EXPLAINERS.map((e) => (
            <ExplainerCard key={e.slug} explainer={e} score={done[e.slug]} headingLevel="h2" />
          ))}
        </div>
      </div>
    </main>
  );
};

const ExplainerNotFound: React.FC = () => (
  <main id="main" tabIndex={-1} className="explainer-page">
    <div className="wrap explainer-wrap">
      <header className="explainer-head">
        <h1>Explicador não encontrado</h1>
        <p className="explainer-index-lede">
          Este endereço não corresponde a nenhum explicador. Veja a lista completa ou volte ao
          início.
        </p>
      </header>
      <p className="explainer-related-more">
        <a href={explainersHref()}>
          Todos os explicadores <ArrowRight aria-hidden="true" size={16} />
        </a>
        <a href={homeHref('#topo')}>
          Página inicial <ArrowRight aria-hidden="true" size={16} />
        </a>
      </p>
    </div>
  </main>
);

