/**
 * Rotas do King's Economy.
 *
 * A página inicial usa rotas por hash (#indicadores, #/acao/PETR4). Os explicadores têm
 * caminho próprio (/economy/explica/selic) para serem pré-renderizados e indexados.
 * Fora da página inicial, um link "#secao" precisa virar "/economy/#secao"; na página
 * inicial ele fica só "#secao", para rolar sem recarregar.
 */

/** '/economy/' em produção e no dev (vite.config.ts). */
export const BASE = import.meta.env.BASE_URL;

export type Route =
  | { kind: 'home' }
  | { kind: 'explainers' }
  | { kind: 'explainer'; slug: string }
  | { kind: 'copom' }
  | { kind: 'budget' }
  | { kind: 'timeMachine' }
  | { kind: 'states' }
  | { kind: 'progress' }
  | { kind: 'explore' }
  | { kind: 'page'; slug: PageSlug };

/** Seções que saíram da página inicial e ganharam endereço próprio. */
export const PAGE_SLUGS = ['mercados', 'no-seu-bolso', 'dinheiro-publico', 'glossario'] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

let onHome = true;

/** Chamado pelo App antes de renderizar, no navegador e na pré-renderização. */
export const setOnHome = (value: boolean) => {
  onHome = value;
};

/** Link para uma seção ou rota por hash da página inicial. */
export const homeHref = (hash: string) => (!hash.startsWith('#') || onHome ? hash : `${BASE}${hash}`);

export const explainersHref = () => `${BASE}explica`;
export const explainerHref = (slug: string) => `${BASE}explica/${slug}`;
export const copomSimHref = () => `${BASE}simulador/copom`;
export const budgetSimHref = () => `${BASE}simulador/orcamento`;
export const timeMachineHref = () => `${BASE}maquina-do-tempo`;
export const statesHref = () => `${BASE}estados`;
export const progressHref = () => `${BASE}meu-progresso`;
export const exploreHref = () => `${BASE}explorar`;
export const pageHref = (slug: PageSlug, hash = '') => `${BASE}${slug}${hash}`;

export const parseRoute = (pathname: string): Route => {
  const base = BASE.replace(/\/$/, '');
  let rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  rest = rest.replace(/^\/+|\/+$/g, '');
  if (rest === 'explica') return { kind: 'explainers' };
  if (rest === 'simulador/copom') return { kind: 'copom' };
  if (rest === 'simulador/orcamento') return { kind: 'budget' };
  if (rest === 'maquina-do-tempo') return { kind: 'timeMachine' };
  if (rest === 'estados') return { kind: 'states' };
  if (rest === 'meu-progresso') return { kind: 'progress' };
  if (rest === 'explorar') return { kind: 'explore' };
  if ((PAGE_SLUGS as readonly string[]).includes(rest)) return { kind: 'page', slug: rest as PageSlug };
  const m = rest.match(/^explica\/([a-z0-9-]+)$/);
  if (m) return { kind: 'explainer', slug: m[1] };
  return { kind: 'home' };
};
