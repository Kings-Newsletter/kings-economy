import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Crown,
  Moon,
  Search,
  Sun,
} from 'lucide-react';

import { StockTicker } from './StockTicker';
import { homeHref } from '../../lib/routes';
import { NAV_LINKS } from '../../lib/nav';
import { SearchDialog } from './SearchDialog';

export type ThemeMode = 'dark' | 'light';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export { NAV_LINKS };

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
  const [searchOpen, setSearchOpen] = useState(false);

  // Atalhos da busca: "/" (fora de campos de texto) e Ctrl+K ou ⌘K.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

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
          <button type="button" className="theme-toggle search-toggle" onClick={() => setSearchOpen(true)} aria-haspopup="dialog">
            <Search aria-hidden="true" size={16} />
            <span>Buscar</span>
            <kbd aria-hidden="true">/</kbd>
          </button>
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
            onClick={() => setSearchOpen(true)}
            aria-label="Buscar"
            aria-haspopup="dialog"
          >
            <Search aria-hidden="true" size={20} />
          </button>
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
              {/* Só texto: com onze seções, ícone e texto não cabem na largura do conteúdo. */}
              {NAV_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <a href={homeHref(href)}>{label}</a>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="section-nav-search"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar"
              title="Buscar (/)"
              aria-haspopup="dialog"
            >
              <Search aria-hidden="true" size={18} strokeWidth={2} />
            </button>
          </div>
        </nav>

        <StockTicker />
        <ReadingProgress />
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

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
