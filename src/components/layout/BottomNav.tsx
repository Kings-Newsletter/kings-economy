import React, { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Award, Compass, FileText, Grid2x2, Home, X } from 'lucide-react';
import type { Route } from '../../lib/routes';
import { explainersHref, exploreHref, homeHref, progressHref } from '../../lib/routes';
import { NAV_LINKS } from '../../lib/nav';

type Tab = 'inicio' | 'explicadores' | 'explorar' | 'progresso';

/** Qual aba fica acesa em cada rota. */
const activeTab = (route: Route['kind']): Tab | null => {
  if (route === 'home') return 'inicio';
  if (route === 'explainers' || route === 'explainer') return 'explicadores';
  if (route === 'explore') return 'explorar';
  if (route === 'progress') return 'progresso';
  return null;
};

// As quatro abas fixas já cobrem estes destinos; o "Mais" mostra o resto.
const IN_TABS = new Set([explainersHref(), exploreHref()]);

/**
 * Barra de navegação inferior de celulares e tablets (onde o menu do topo some).
 *
 * - Lei de Hick: cinco alvos na barra, para a escolha ser rápida. As outras seções ficam
 *   no "Mais", que abre um painel colado à própria barra, sem sair da zona do polegar.
 * - Lei de Fitts: alvos grandes (a largura dividida em cinco, 64 px de altura) na base
 *   da tela, e o painel em grade de três colunas com blocos de 76 px.
 */
export const BottomNav: React.FC<{ route: Route['kind'] }> = ({ route }) => {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const active = open ? null : activeTab(route);

  const items: Array<{ id: Tab; label: string; icon: LucideIcon; href: string }> = [
    { id: 'inicio', label: 'Início', icon: Home, href: homeHref('#topo') },
    { id: 'explicadores', label: 'Explicadores', icon: FileText, href: explainersHref() },
    { id: 'explorar', label: 'Explorar', icon: Compass, href: exploreHref() },
    { id: 'progresso', label: 'Progresso', icon: Award, href: progressHref() },
  ];
  const more = NAV_LINKS.filter((l) => !IN_TABS.has(l.href));

  // Fecha com Esc, com toque fora da barra, ao navegar por hash e se a tela crescer.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        moreRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(false);
    };
    const close = () => setOpen(false);
    const wide = window.matchMedia('(min-width: 1081px)');
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('hashchange', close);
    wide.addEventListener('change', close);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('hashchange', close);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  return (
    <>
      <div className={`bottom-scrim${open ? ' is-open' : ''}`} aria-hidden="true" />
      <nav ref={navRef} className={`bottom-nav${open ? ' is-open' : ''}`} aria-label="Navegação principal">
        <div id="bottom-more" className="bottom-more" hidden={!open}>
          <p className="bottom-more-title">Mais seções</p>
          <ul>
            {more.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a href={homeHref(href)} onClick={() => setOpen(false)}>
                  <Icon aria-hidden="true" size={22} strokeWidth={1.8} />
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <ul className="bottom-tabs">
          {items.map(({ id, label, icon: Icon, href }) => (
            <li key={id}>
              <a href={href} aria-current={active === id ? 'page' : undefined} onClick={() => setOpen(false)}>
                <Icon aria-hidden="true" size={22} strokeWidth={active === id ? 2.3 : 1.8} />
                <span>{label}</span>
              </a>
            </li>
          ))}
          <li>
            <button
              ref={moreRef}
              type="button"
              aria-expanded={open}
              aria-controls="bottom-more"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? (
                <X aria-hidden="true" size={22} strokeWidth={2.3} />
              ) : (
                <Grid2x2 aria-hidden="true" size={22} strokeWidth={1.8} />
              )}
              <span>{open ? 'Fechar' : 'Mais'}</span>
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
};
