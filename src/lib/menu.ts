/**
 * Estado do menu completo, compartilhado entre o botão "Menu" do topo (computador) e o
 * botão "Explorar" da barra inferior (celular). O painel em si fica no Header.
 */
import { useSyncExternalStore } from 'react';

export const MENU_ID = 'menu-completo';
export const MOBILE_QUERY = '(max-width: 900px)';

interface MenuState {
  open: boolean;
  /** Fechando: o painel ainda aparece enquanto toca a animação de saída. */
  closing: boolean;
  /** Pedido para levar o foco ao campo de busca ao abrir. */
  focusSearch: boolean;
}

let state: MenuState = { open: false, closing: false, focusSearch: false };
let lastButton: HTMLElement | null = null;
let closeTimer = 0;
const listeners = new Set<() => void>();

const set = (next: Partial<MenuState>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const SERVER_STATE: MenuState = { open: false, closing: false, focusSearch: false };

export const useMenu = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const openMenu = (button: HTMLElement | null, focusSearch = false) => {
  lastButton = button;
  window.clearTimeout(closeTimer);
  // No celular a página de trás não rola enquanto o painel de tela cheia está aberto.
  if (window.matchMedia(MOBILE_QUERY).matches) document.documentElement.classList.add('menu-aberto');
  set({ open: true, closing: false, focusSearch });
};

export const closeMenu = (returnFocus = false) => {
  // A trava sai já no clique: um link do painel precisa rolar a página até a seção.
  document.documentElement.classList.remove('menu-aberto');
  if (!state.open) return;
  set({ open: false, closing: true, focusSearch: false });
  window.clearTimeout(closeTimer);
  closeTimer = window.setTimeout(() => set({ closing: false }), reducedMotion() ? 0 : 180);
  if (returnFocus) lastButton?.focus({ preventScroll: true });
};

export const toggleMenu = (button: HTMLElement | null) => (state.open ? closeMenu() : openMenu(button));
