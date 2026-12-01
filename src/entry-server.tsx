/**
 * Entrada da pré-renderização (scripts/prerender.mjs). Roda no Node durante o build:
 * gera o HTML de cada explicador para o Google ler sem executar JavaScript.
 * No navegador, src/main.tsx monta o App de novo por cima desse HTML.
 */
import { renderToString } from 'react-dom/server';
import { App } from './App';

export { EXPLAINERS, SITE_ORIGIN, explainerPath } from './data/explainers';
export { PAGE_TITLES } from './components/pages/SectionPage';

export const render = (path: string) => renderToString(<App path={path} />);
