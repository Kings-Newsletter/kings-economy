import React, { useEffect, useRef, useState } from 'react';
import { StockPage } from './components/sections/StockPage';
import { Header, ThemeMode } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/sections/HeroSection';
import { BasicsTrail } from './components/sections/BasicsTrail';
import { EditorialSectionsGrid } from './components/sections/EditorialSectionsGrid';
import { IndicatorsPanel } from './components/sections/IndicatorsPanel';
import { DidacticAndAnalysisSection } from './components/sections/DidacticAndAnalysisSection';
import { IndicatorStrip } from './components/sections/IndicatorStrip';
import { AgendaSection } from './components/sections/AgendaSection';
import { ReleasesSection } from './components/sections/ReleasesSection';
import { BASIC_LESSONS } from './data/basics';
import { useIndicators } from './lib/useIndicators';
import { EconomicSectionId } from './types/economy';
import { ExplainerIndex, ExplainerPage } from './components/explainer/ExplainerPage';
import { parseRoute, setOnHome } from './lib/routes';
import { BottomNav } from './components/layout/BottomNav';
import { CopomSimulator } from './components/sim/CopomSimulator';
import { BudgetGame } from './components/sim/BudgetGame';
import { SectionPage } from './components/pages/SectionPage';
import { TimeMachine } from './components/pages/TimeMachine';
import { StatesMap } from './components/pages/StatesMap';
import { ProgressPage } from './components/pages/ProgressPage';
import { ExplorePage } from './components/pages/ExplorePage';
import { useMarket } from './lib/marketData';

const THEME_KEY = 'ke-theme';

const readInitialTheme = (): ThemeMode => {
  // Na pré-renderização não há navegador: o tema real é aplicado quando a página abre.
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* armazenamento indisponível: segue a preferência do sistema */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

/**
 * Rotas por caminho: /economy/explica e /economy/explica/<slug> são páginas próprias
 * (pré-renderizadas no build). Todo o resto é a página inicial, com rotas por hash.
 * `path` só é passado na pré-renderização (src/entry-server.tsx).
 */
export const App: React.FC<{ path?: string }> = ({ path }) => {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const route = parseRoute(path ?? window.location.pathname);
  setOnHome(route.kind === 'home');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* sem persistência, o tema vale só para esta visita */
    }
  }, [theme]);

  const header = (
    <Header
      theme={theme}
      onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
    />
  );

  if (route.kind === 'home')
    return (
      <>
        <Home header={header} />
        <BottomNav route="home" />
      </>
    );

  return (
    <>
      {header}
      {route.kind === 'explainer' ? (
        <ExplainerPage slug={route.slug} />
      ) : route.kind === 'copom' ? (
        <CopomSimulator />
      ) : route.kind === 'budget' ? (
        <BudgetGame />
      ) : route.kind === 'timeMachine' ? (
        <TimeMachine />
      ) : route.kind === 'states' ? (
        <StatesMap />
      ) : route.kind === 'progress' ? (
        <ProgressPage />
      ) : route.kind === 'explore' ? (
        <ExplorePage />
      ) : route.kind === 'page' ? (
        <SectionPage slug={route.slug} />
      ) : (
        <ExplainerIndex />
      )}
      <Footer />
      <BottomNav route={route.kind} />
    </>
  );
};

const Home: React.FC<{ header: React.ReactNode }> = ({ header }) => {
  const [activeSection, setActiveSection] = useState<EconomicSectionId | 'todas'>('todas');
  const [lessonIndex, setLessonIndex] = useState(0);
  const readings = useIndicators();
  const market = useMarket();

  const openLesson = (index: number) =>
    setLessonIndex(Math.min(BASIC_LESSONS.length - 1, Math.max(0, index)));
  const clearSection = () => setActiveSection('todas');

  // Rotas por hash: "#/acao/PETR4" abre a página da ação; qualquer outro hash é uma seção.
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const stockSymbol = hash.startsWith('#/acao/') ? decodeURIComponent(hash.slice(7)).toUpperCase() : null;
  const subPage = stockSymbol ? 'acao' : null;

  // Ao voltar da página da ação para uma seção, rola até ela depois de a página inicial montar.
  const wasStockRef = useRef(Boolean(subPage));
  useEffect(() => {
    if (subPage) {
      wasStockRef.current = true;
      document.title = `${stockSymbol?.startsWith('^') ? 'Ibovespa' : stockSymbol}: gráficos e números | King's Economy`;
      return;
    }
    document.title = "King's Economy";
    if (wasStockRef.current) {
      wasStockRef.current = false;
      requestAnimationFrame(() => {
        const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
        if (target) target.scrollIntoView();
        else window.scrollTo({ top: 0 });
      });
    }
  }, [subPage, stockSymbol, hash]);

  if (stockSymbol) {
    return (
      <>
        {header}
        <StockPage symbol={stockSymbol} />
        <Footer />
      </>
    );
  }

  return (
    <>
      {header}

      <IndicatorStrip readings={readings} market={market} />

      <main id="main" tabIndex={-1}>
        <HeroSection onOpenLesson={openLesson} />
        <ReleasesSection />
        <AgendaSection />
        <BasicsTrail lessonIndex={lessonIndex} onLessonChange={openLesson} />
        <EditorialSectionsGrid activeSection={activeSection} onSelectSection={setActiveSection} />
        <IndicatorsPanel
          activeSection={activeSection}
          onClearSection={clearSection}
          readings={readings}
        />
        <DidacticAndAnalysisSection activeSection={activeSection} onClearSection={clearSection} />
      </main>

      <Footer />
    </>
  );
};

export default App;
