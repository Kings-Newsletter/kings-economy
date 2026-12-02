import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Award, Compass, FileText, Home, Menu } from 'lucide-react';
import type { Route } from '../../lib/routes';
import { explainersHref, homeHref, progressHref } from '../../lib/routes';

type Tab = 'inicio' | 'explicadores' | 'explorar' | 'progresso';

/** Qual aba fica acesa em cada rota. */
const activeTab = (route: Route['kind']): Tab | null => {
  if (route === 'home') return 'inicio';
  if (route === 'explainers' || route === 'explainer') return 'explicadores';
  if (route === 'progress') return 'progresso';
  return 'explorar';
};

/**
 * Barra de navegação inferior, só no celular e em tablets pequenos.
 *
 * - Lei de Hick: cinco opções no máximo, para a escolha ser rápida; o resto fica no "Menu".
 * - Lei de Fitts: alvos grandes (a largura toda dividida em cinco, 64 px de altura) na
 *   zona do polegar, na base da tela.
 */
export const BottomNav: React.FC<{ route: Route['kind'] }> = ({ route }) => {
  const active = activeTab(route);
  const items: Array<{ id: Tab; label: string; icon: LucideIcon; href: string }> = [
    { id: 'inicio', label: 'Início', icon: Home, href: homeHref('#topo') },
    { id: 'explicadores', label: 'Explicadores', icon: FileText, href: explainersHref() },
    { id: 'explorar', label: 'Explorar', icon: Compass, href: homeHref('#explorar') },
    { id: 'progresso', label: 'Progresso', icon: Award, href: progressHref() },
  ];

  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      <ul>
        {items.map(({ id, label, icon: Icon, href }) => (
          <li key={id}>
            <a href={href} aria-current={active === id ? 'page' : undefined}>
              <Icon aria-hidden="true" size={22} strokeWidth={active === id ? 2.3 : 1.8} />
              <span>{label}</span>
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => window.dispatchEvent(new Event('ke:open-menu'))}>
            <Menu aria-hidden="true" size={22} strokeWidth={1.8} />
            <span>Menu</span>
          </button>
        </li>
      </ul>
    </nav>
  );
};
