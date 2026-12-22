import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Award, FileText, Gavel, Home, Plus } from 'lucide-react';
import type { Route } from '../../lib/routes';
import { copomSimHref, explainersHref, homeHref, progressHref } from '../../lib/routes';
import { MENU_ID, toggleMenu, useMenu } from '../../lib/menu';

type Tab = 'inicio' | 'explicadores' | 'simulador' | 'progresso';

/** Qual atalho fica aceso em cada rota. */
const activeTab = (route: Route['kind']): Tab | null => {
  if (route === 'home') return 'inicio';
  if (route === 'explainers' || route === 'explainer') return 'explicadores';
  if (route === 'copom') return 'simulador';
  if (route === 'progress') return 'progresso';
  return null;
};

type Item = { id: Tab; label: string; icon: LucideIcon; href: () => string };
const LEFT: Item[] = [
  { id: 'inicio', label: 'Início', icon: Home, href: () => homeHref('#topo') },
  { id: 'explicadores', label: 'Explica', icon: FileText, href: explainersHref },
];
const RIGHT: Item[] = [
  { id: 'simulador', label: 'Simulador', icon: Gavel, href: copomSimHref },
  { id: 'progresso', label: 'Progresso', icon: Award, href: progressHref },
];

/**
 * Barra de navegação inferior do celular, no formato comum da família Kings: dois atalhos de
 * cada lado e o botão central "Explorar", que abre o menu completo (painel do Header).
 */
export const BottomNav: React.FC<{ route: Route['kind'] }> = ({ route }) => {
  const menu = useMenu();
  const active = activeTab(route);

  const renderItem = ({ id, label, icon: Icon, href }: Item) => (
    <a
      key={id}
      href={href()}
      className={active === id ? 'ativo' : undefined}
      aria-current={active === id ? 'page' : undefined}
    >
      <span className="bn-icon">
        <Icon aria-hidden="true" size={20} strokeWidth={1.9} />
      </span>
      <span className="bn-label">{label}</span>
    </a>
  );

  return (
    <nav className="bottom-nav" aria-label="Navegação inferior">
      {LEFT.map(renderItem)}
      <button
        type="button"
        className="bn-explore"
        aria-expanded={menu.open}
        aria-controls={MENU_ID}
        aria-label={menu.open ? 'Fechar o menu' : 'Abrir todas as seções'}
        onClick={(e) => toggleMenu(e.currentTarget)}
      >
        <span className="bn-circle" aria-hidden="true">
          <Plus size={26} strokeWidth={2.1} />
        </span>
        <span className="bn-label" aria-hidden="true">
          {menu.open ? 'Fechar' : 'Explorar'}
        </span>
      </button>
      {RIGHT.map(renderItem)}
    </nav>
  );
};
