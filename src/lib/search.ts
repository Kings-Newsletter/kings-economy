/**
 * Busca do site, toda no navegador: explicadores, glossário, lições da trilha, indicadores
 * e páginas. O índice é pequeno (algumas dezenas de itens), então não precisa de servidor.
 */
import { BASIC_LESSONS } from '../data/basics';
import { GLOSSARY_ENTRIES, INDICATOR_ARCHITECTURE } from '../data/economicContent';
import { EXPLAINERS } from '../data/explainers';
import { GROUPS } from '../components/pages/ExplorePage';
import { NAV_LINKS } from './nav';
import { explainerHref, homeHref, pageHref } from './routes';

export type ResultKind = 'Explicador' | 'Glossário' | 'Lição' | 'Indicador' | 'Página';

export interface SearchResult {
  kind: ResultKind;
  title: string;
  text: string;
  href: string;
}

interface Entry extends SearchResult {
  /** Palavras extras que não aparecem no texto mas o leitor costuma digitar. */
  keywords?: string;
  weight: number;
}

const SYNONYMS: Record<string, string> = {
  selic: 'juros taxa de juros copom banco central bc',
  'inflacao-pessoal': 'ipca inflação preços carestia custo de vida',
  dolar: 'câmbio moeda ptax real dólar',
  impostos: 'tributos imposto icms iss ibs cbs reforma tributária',
  pib: 'crescimento recessão produção economia',
  desemprego: 'emprego trabalho pnad desocupação vagas',
};

export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const buildIndex = (): Entry[] => [
  ...EXPLAINERS.map((e) => ({
    kind: 'Explicador' as const,
    title: e.title,
    text: e.description,
    href: explainerHref(e.slug),
    keywords: `${SYNONYMS[e.slug] ?? ''} ${e.oneLiner} ${e.howItWorks.join(' ')}`,
    weight: 10,
  })),
  ...GLOSSARY_ENTRIES.map((g) => {
    const short = g.term.split(' (')[0];
    return {
      kind: 'Glossário' as const,
      title: g.term,
      text: g.plainDefinition,
      href: `${pageHref('glossario')}?q=${encodeURIComponent(short)}`,
      keywords: `${g.relatedTerms.join(' ')} ${g.category}`,
      weight: 6,
    };
  }),
  ...BASIC_LESSONS.map((l, i) => ({
    kind: 'Lição' as const,
    title: `${i + 1}. ${l.title}`,
    text: l.inOneSentence,
    href: homeHref(`#licao-${l.id}`),
    keywords: `economia do zero trilha ${l.explanation.join(' ')}`,
    weight: 3,
  })),
  ...INDICATOR_ARCHITECTURE.map((ind) => ({
    kind: 'Indicador' as const,
    title: ind.name,
    text: ind.whatItMeasures,
    href: homeHref('#indicadores'),
    keywords: `${ind.fullName} ${ind.institution}`,
    weight: 0,
  })),
  ...GROUPS.flatMap((g) =>
    g.items.map((it) => ({
      kind: 'Página' as const,
      title: it.title,
      text: it.text,
      href: it.href(),
      keywords: `${g.title} ${it.tag ?? ''}`,
      weight: 5,
    }))
  ),
  ...NAV_LINKS.filter((l) => !GROUPS.some((g) => g.items.some((it) => it.href() === l.href))).map((l) => ({
    kind: 'Página' as const,
    title: l.label,
    text: '',
    href: homeHref(l.href),
    weight: 1,
  })),
];

/** Busca por palavras: todas precisam aparecer; o título pesa mais que o texto. */
export const search = (query: string, limit = 24): SearchResult[] => {
  const q = normalize(query.trim());
  if (!q) return [];
  // Palavras de até duas letras ("e", "de", "o") não filtram nada.
  const words = q.split(/\s+/).filter(Boolean);
  const tokens = words.filter((t) => t.length > 2).length ? words.filter((t) => t.length > 2) : words;
  const seen = new Set<string>();
  return buildIndex()
    .map((e) => {
      const title = normalize(e.title);
      const body = normalize(`${e.text} ${e.keywords ?? ''}`);
      if (!tokens.every((t) => title.includes(t) || body.includes(t))) return null;
      let score = e.weight;
      if (title === q) score += 30;
      else if (title.startsWith(q)) score += 18;
      else if (title.includes(q)) score += 12;
      for (const t of tokens) {
        if (new RegExp(`(^|[^a-z0-9])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(title)) score += 5;
        else if (title.includes(t)) score += 3;
        else score += 1;
      }
      return { e, score };
    })
    .filter((r): r is { e: Entry; score: number } => r !== null)
    .sort((a, b) => b.score - a.score)
    .filter(({ e }) => {
      const key = `${e.kind}|${e.href}|${e.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit)
    .map(({ e }) => ({ kind: e.kind, title: e.title, text: e.text, href: e.href }));
};

export const SUGGESTIONS = ['Selic', 'Inflação', 'Dólar', 'PIB', 'CDI', 'Desemprego', 'Impostos'];
