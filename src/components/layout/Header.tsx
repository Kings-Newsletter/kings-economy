import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Crown,
  Mail,
  Menu,
  Moon,
  PiggyBank,
  Scale,
  Search,
  Sun,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';

import { StockTicker } from './StockTicker';
import type { Route } from '../../lib/routes';
import { copomSimHref, explainersHref, homeHref, pageHref } from '../../lib/routes';
import { NAV_LINKS } from '../../lib/nav';
import { closeMenu, MENU_ID, MOBILE_QUERY, toggleMenu, useMenu } from '../../lib/menu';
import { search, SUGGESTIONS } from '../../lib/search';
import { SearchDialog } from './SearchDialog';
import { LogoMark } from '../ui/LogoMark';

export type ThemeMode = 'dark' | 'light';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  route: Route;
}

export { NAV_LINKS };

/** Seções principais, em linha na navbar do computador. As demais ficam no Menu. */
const MAIN_LINKS: Array<{ href: string; label: string; isActive: (r: Route) => boolean }> = [
  { href: '#indicadores', label: 'Indicadores', isActive: () => false },
  { href: explainersHref(), label: 'Explicadores', isActive: (r) => r.kind === 'explainers' || r.kind === 'explainer' },
  { href: copomSimHref(), label: 'Simulador', isActive: (r) => r.kind === 'copom' },
  { href: pageHref('mercados'), label: 'Mercados', isActive: (r) => r.kind === 'page' && r.slug === 'mercados' },
  { href: pageHref('glossario'), label: 'Glossário', isActive: (r) => r.kind === 'page' && r.slug === 'glossario' },
];

/** Sites da família Kings, todos sob kingsnewsletter.com. */
const FAMILY: Array<{ name: string; desc: string; href: string; icon: LucideIcon; current?: boolean }> = [
  { name: "King's Newsletter", desc: 'A newsletter da família', href: 'https://kingsnewsletter.com/', icon: Mail },
  {
    name: "King's Economy",
    desc: 'Economia explicada do zero',
    href: 'https://kingsnewsletter.com/economy',
    icon: TrendingUp,
    current: true,
  },
  { name: "King's Legis", desc: 'Leis e política', href: 'https://kingsnewsletter.com/legis', icon: Scale },
  { name: "King's Sports", desc: 'Esporte', href: 'https://kingsnewsletter.com/sports', icon: Trophy },
  {
    name: "King's Finance",
    desc: 'Seu dinheiro no dia a dia',
    href: 'https://kingsnewsletter.com/finance',
    icon: PiggyBank,
  },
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

const FamilyList: React.FC<{ onPick?: () => void }> = ({ onPick }) => (
  <ul className="family-list">
    {FAMILY.map(({ name, desc, href, icon: Icon, current }) => (
      <li key={href}>
        <a href={href} aria-current={current ? 'page' : undefined} onClick={onPick}>
          <span className="family-icon" aria-hidden="true">
            <Icon size={18} strokeWidth={1.9} />
          </span>
          <span className="family-text">
            <strong translate="no">{name}</strong>
            <span>{desc}</span>
          </span>
          {current ? (
            <span className="family-here">
              <Check aria-hidden="true" size={14} />
              Você está aqui
            </span>
          ) : (
            <ChevronRight aria-hidden="true" size={16} className="family-arrow" />
          )}
        </a>
      </li>
    ))}
  </ul>
);

/** Seletor discreto da família Kings na navbar do computador. */
const FamilySwitcher: React.FC = () => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <div className="family-switch" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="family-switch-button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
      >
        <Crown aria-hidden="true" size={15} strokeWidth={1.8} />
        <span>Família Kings</span>
        <ChevronDown aria-hidden="true" size={15} className="family-switch-chevron" />
      </button>
      <div id={listId} className="family-switch-pop" hidden={!open}>
        <FamilyList onPick={() => setOpen(false)} />
      </div>
    </div>
  );
};

export const Header: React.FC<HeaderProps> = ({ theme, onToggleTheme, route }) => {
  const nextThemeLabel = theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro';
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const menu = useMenu();
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => search(query, 8), [query]);

  // Atalhos da busca: "/" (fora de campos de texto) e Ctrl+K ou ⌘K.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        closeMenu();
        setSearchOpen(true);
      } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        closeMenu();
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

  // Com o painel aberto: Esc fecha; mudar entre celular e computador ou navegar também fecha.
  useEffect(() => {
    if (!menu.open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeMenu(true);
    const mobile = window.matchMedia(MOBILE_QUERY);
    const onChange = () => closeMenu();
    document.addEventListener('keydown', onKey);
    mobile.addEventListener('change', onChange);
    window.addEventListener('hashchange', onChange);
    // No celular o teclado cobriria o painel; o foco no campo só ajuda no computador.
    if (!mobile.matches || menu.focusSearch)
      requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
    return () => {
      document.removeEventListener('keydown', onKey);
      mobile.removeEventListener('change', onChange);
      window.removeEventListener('hashchange', onChange);
    };
  }, [menu.open, menu.focusSearch]);

  // O campo começa vazio a cada abertura.
  useEffect(() => {
    if (!menu.open && !menu.closing) setQuery('');
  }, [menu.open, menu.closing]);

  useEffect(() => () => closeMenu(), []);

  // Qualquer link dentro do painel fecha o painel.
  const onPanelClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a')) closeMenu();
  };

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const first = results[0];
    if (!first) return;
    closeMenu();
    if (first.href.startsWith('#')) window.location.hash = first.href;
    else window.location.href = first.href;
  };

  const q = query.trim();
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

      <div className="sticky-bar">
        <div className="topnav-row">
          <header className="wrap topnav">
            <a className="brand" href={homeHref('#topo')} translate="no">
              <LogoMark className="brand-mark" />
              <span>King&apos;s Economy</span>
            </a>

            <nav className="topnav-links" aria-label="Principal">
              <ul>
                {MAIN_LINKS.map(({ href, label, isActive }) => (
                  <li key={href}>
                    <a href={homeHref(href)} aria-current={isActive(route) ? 'page' : undefined}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="topnav-actions">
              <FamilySwitcher />
              <button
                type="button"
                className="nav-button"
                onClick={() => {
                  closeMenu();
                  setSearchOpen(true);
                }}
                aria-haspopup="dialog"
                title="Buscar (/)"
              >
                <Search aria-hidden="true" size={16} />
                Buscar
              </button>
              <button
                type="button"
                className="nav-button nav-button-solid"
                aria-expanded={menu.open}
                aria-controls={MENU_ID}
                onClick={(e) => toggleMenu(e.currentTarget)}
              >
                {menu.open ? <X aria-hidden="true" size={16} /> : <Menu aria-hidden="true" size={16} />}
                {menu.open ? 'Fechar' : 'Menu'}
              </button>
            </div>
          </header>

          <div
            id={MENU_ID}
            className={menu.closing ? 'menu-panel menu-panel-closing' : 'menu-panel'}
            hidden={!menu.open && !menu.closing}
            onClick={onPanelClick}
          >
            <div className="wrap menu-panel-inner">
              <form className="menu-search" role="search" onSubmit={onSearch}>
                <label className="sr-only" htmlFor="menu-q">
                  Buscar no site
                </label>
                <Search aria-hidden="true" size={18} />
                <input
                  ref={inputRef}
                  id="menu-q"
                  type="search"
                  enterKeyHint="search"
                  placeholder="Buscar Selic, inflação, CDI…"
                  autoComplete="off"
                  spellCheck={false}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button type="submit" className="nav-button nav-button-solid menu-search-submit">
                  Buscar
                </button>
              </form>

              {q ? (
                <section className="menu-block menu-results" aria-labelledby="menu-results">
                  <h2 className="menu-kicker" id="menu-results" aria-live="polite">
                    {results.length
                      ? `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`
                      : 'Nada encontrado'}
                  </h2>
                  {results.length ? (
                    <ul className="menu-list">
                      {results.map((r) => (
                        <li key={`${r.kind}-${r.href}-${r.title}`}>
                          <a href={r.href}>
                            <span className="menu-result">
                              <strong>{r.title}</strong>
                              <span>{r.kind}</span>
                            </span>
                            <ChevronRight aria-hidden="true" size={16} className="menu-arrow" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="menu-empty">
                      Tente uma palavra mais curta, como &ldquo;juros&rdquo; ou &ldquo;preços&rdquo;.
                    </p>
                  )}
                </section>
              ) : (
                <>
                  <section className="menu-chips-block" aria-labelledby="menu-chips">
                    <h2 className="sr-only" id="menu-chips">
                      Buscas comuns
                    </h2>
                    <ul className="menu-chips">
                      {SUGGESTIONS.map((s) => (
                        <li key={s}>
                          <button type="button" onClick={() => setQuery(s)}>
                            {s}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <div className="menu-columns">
                    <nav className="menu-block" aria-labelledby="menu-sections">
                      <h2 className="menu-kicker" id="menu-sections">
                        Seções
                      </h2>
                      <ul className="menu-list menu-list-2">
                        {NAV_LINKS.map(({ href, label, icon: Icon }) => (
                          <li key={href}>
                            <a href={homeHref(href)}>
                              <Icon aria-hidden="true" size={18} strokeWidth={1.9} />
                              {label}
                              <ChevronRight aria-hidden="true" size={16} className="menu-arrow" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </nav>

                    <nav className="menu-block" aria-labelledby="menu-family">
                      <h2 className="menu-kicker" id="menu-family">
                        Família Kings
                      </h2>
                      <FamilyList />
                    </nav>
                  </div>

                  <section className="menu-block menu-mobile-only" aria-labelledby="menu-prefs">
                    <h2 className="menu-kicker" id="menu-prefs">
                      Preferências
                    </h2>
                    <button type="button" className="menu-theme" onClick={onToggleTheme}>
                      {themeIcon}
                      {nextThemeLabel}
                    </button>
                    {today && <p className="menu-date">{today}</p>}
                  </section>
                </>
              )}
            </div>
          </div>
        </div>

        <StockTicker />
        <ReadingProgress />
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

      {showBackToTop && !menu.open && (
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
