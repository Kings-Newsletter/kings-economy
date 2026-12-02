import React, { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowUp,
  BarChart3,
  BookOpen,
  Compass,
  CalendarDays,
  CandlestickChart,
  Crown,
  FileText,
  Gavel,
  Megaphone,
  GraduationCap,
  Landmark,
  Moon,
  Sun,
  Wallet,
} from 'lucide-react';

import { StockTicker } from './StockTicker';
import { copomSimHref, explainersHref, exploreHref, homeHref, pageHref } from '../../lib/routes';

export type ThemeMode = 'dark' | 'light';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const NAV_LINKS: Array<{ href: string; label: string; icon: LucideIcon }> = [
  { href: '#saiu-o-dado', label: 'Saiu o dado', icon: Megaphone },
  { href: '#agenda', label: 'Agenda', icon: CalendarDays },
  { href: '#do-zero', label: 'Do zero', icon: GraduationCap },
  { href: '#indicadores', label: 'Indicadores', icon: BarChart3 },
  { href: explainersHref(), label: 'Explicadores', icon: FileText },
  { href: copomSimHref(), label: 'Simulador', icon: Gavel },
  { href: pageHref('no-seu-bolso'), label: 'No seu bolso', icon: Wallet },
  { href: pageHref('mercados'), label: 'Mercados', icon: CandlestickChart },
  { href: pageHref('dinheiro-publico'), label: 'Dinheiro público', icon: Landmark },
  { href: pageHref('glossario'), label: 'Glossário', icon: BookOpen },
  { href: exploreHref(), label: 'Explorar', icon: Compass },
];

// Na pré-renderização fica vazio, para o HTML publicado não carregar a data do build.
const today =
  typeof window === 'undefined'
    ? ''
    : new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date());

/** Barra fina de progresso de leitura, presa ao menu. Atualiza via transform, sem reflow. */
const ReadingProgress: React.FC = () => {
  const barRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <span className="reading-progress" aria-hidden="true">
      <span ref={barRef} />
    </span>
  );
};

export const Header: React.FC<HeaderProps> = ({ theme, onToggleTheme }) => {
  const nextThemeLabel = theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro';
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const updateVisibility = () => setShowBackToTop(window.scrollY > 400);
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, []);

  const themeIcon = theme === 'dark' ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />;

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          // Sem mudar o hash, para não sair da página da ação.
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Pular para o conteúdo
      </a>

      {/* Âncora do topo, sempre visível (o cabeçalho grande some em telas menores). */}
      <span id="topo" className="top-anchor" aria-hidden="true" />

      <div className="masthead-topbar">
        <div className="wrap masthead-top">
          <p className="masthead-date">{today}</p>
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
          >
            {theme === 'dark' ? <Sun aria-hidden="true" size={16} /> : <Moon aria-hidden="true" size={16} />}
            <span>{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span>
          </button>
        </div>
      </div>

      <header className="masthead">
        <div className="wrap masthead-brand">
          <a className="brand" href={homeHref('#topo')} translate="no">
            <Crown className="brand-mark" aria-hidden="true" strokeWidth={1.6} />
            <span>King&apos;s Economy</span>
          </a>
          <p className="masthead-tagline">A economia explicada do jeito que você entende.</p>
        </div>
      </header>

      <div className="sticky-bar">
        {/* Barra compacta de telas menores: marca e tema. A navegação fica na barra inferior. */}
        <div className="wrap appbar">
          <a className="appbar-brand" href={homeHref('#topo')} translate="no">
            <Crown className="brand-mark" aria-hidden="true" strokeWidth={1.7} />
            <span>King&apos;s Economy</span>
          </a>
          <button
            type="button"
            className="appbar-button"
            onClick={onToggleTheme}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
          >
            {themeIcon}
          </button>
        </div>

        {/* Menu em linha de telas grandes. */}
        <nav className="section-nav" aria-label="Seções do portal">
          <div className="wrap">
            <ul>
              {NAV_LINKS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <a href={homeHref(href)}>
                    <Icon aria-hidden="true" size={16} strokeWidth={1.9} />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <StockTicker />
        <ReadingProgress />
      </div>

      {showBackToTop && (
        <button
          type="button"
          className="back-to-top"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            })
          }
          aria-label="Voltar ao topo"
          title="Voltar ao topo"
        >
          <ArrowUp aria-hidden="true" size={20} />
        </button>
      )}
    </>
  );
};
