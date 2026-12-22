/**
 * Pré-renderiza as páginas de explicador depois do build.
 *
 *   dist/explica/index.html           lista de explicadores
 *   dist/explica/<slug>/index.html    um explicador
 *   dist/sitemap.xml                  página inicial, lista e explicadores
 *
 * Cada HTML sai com título, descrição, link canônico, Open Graph e dados estruturados
 * (schema.org) próprios. O JavaScript do site continua o mesmo e assume a página ao abrir.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrEntry = join(root, 'dist-ssr', 'entry-server.js');

const { render, EXPLAINERS, SITE_ORIGIN, explainerPath, PAGE_TITLES } = await import(pathToFileURL(ssrEntry).href);
const template = await readFile(join(dist, 'index.html'), 'utf8');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** JSON dentro de <script>: impede que um "</script>" no texto feche a tag. */
const json = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
/** dd/mm/aaaa → aaaa-mm-dd */
const isoDate = (d) => d.split('/').reverse().join('-');

const page = ({ path, title, description, type = 'website', jsonLd = [], noindex = false }) => {
  const url = `${SITE_ORIGIN}${path}`;
  const head = [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta name="robots" content="${noindex ? 'noindex' : 'index,follow,max-image-preview:large,max-snippet:-1'}" />`,
    `<meta property="og:site_name" content="King's Economy" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    ...jsonLd.map((d) => `<script type="application/ld+json">${json(d)}</script>`),
  ].join('\n    ');

  // O modelo é a página inicial: sai tudo o que é só dela (canônico, robots, Open Graph,
  // Twitter e dados estruturados). Senão cada página sairia com dois canônicos.
  let html = template
    .replace(/\s*<link rel="canonical"[^>]*>/, '')
    .replace(/\s*<meta (?:name="(?:robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g, '')
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/, `<meta name="description" content="${esc(description)}" />`)
    .replace('</head>', `    ${head}\n  </head>`);

  // #root é o último elemento do <body> (o Vite move o script para o <head>).
  const rootStart = html.indexOf('<div id="root">');
  const bodyClose = html.indexOf('</body>', rootStart);
  const bodyEnd = html.lastIndexOf('</div>', bodyClose);
  if (rootStart < 0 || bodyClose < 0 || bodyEnd < rootStart) throw new Error('Modelo de HTML inesperado em dist/index.html');
  html = `${html.slice(0, rootStart)}<div id="root">${render(path)}</div>${html.slice(bodyEnd + '</div>'.length)}`;
  return html;
};

const write = async (rel, content) => {
  const file = join(dist, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
};

const publisher = { '@type': 'Organization', name: "King's Newsletter", url: SITE_ORIGIN };
const homeUrl = `${SITE_ORIGIN}/economy`;
const indexPath = '/economy/explica';

await write(
  'explica/index.html',
  page({
    path: indexPath,
    title: "Explicadores: a economia do Brasil explicada | King's Economy",
    description:
      'Selic, inflação, dólar, impostos, PIB e desemprego explicados do zero: uma frase, uma analogia, os números oficiais, o que muda pra você e um teste rápido.',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'Explicadores',
        url: `${SITE_ORIGIN}${indexPath}`,
        inLanguage: 'pt-BR',
        hasPart: EXPLAINERS.map((e) => ({ '@type': 'Article', headline: e.title, url: `${SITE_ORIGIN}${explainerPath(e.slug)}` })),
      },
    ],
  })
);

for (const e of EXPLAINERS) {
  const path = explainerPath(e.slug);
  await write(
    `explica/${e.slug}/index.html`,
    page({
      path,
      title: `${e.title} | King's Economy`,
      description: e.description,
      type: 'article',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: e.title,
          description: e.description,
          inLanguage: 'pt-BR',
          dateModified: isoDate(e.updatedAt),
          mainEntityOfPage: `${SITE_ORIGIN}${path}`,
          author: publisher,
          publisher,
          isAccessibleForFree: true,
          educationalLevel: e.level,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: "King's Economy", item: homeUrl },
            { '@type': 'ListItem', position: 2, name: 'Explicadores', item: `${SITE_ORIGIN}${indexPath}` },
            { '@type': 'ListItem', position: 3, name: e.title, item: `${SITE_ORIGIN}${path}` },
          ],
        },
      ],
    })
  );
}

await write(
  'simulador/copom/index.html',
  page({
    path: '/economy/simulador/copom',
    title: "Simulador: você é o Copom | King's Economy",
    description:
      'Decida a Selic em oito reuniões e tente levar a inflação para a meta de 3% sem derrubar o emprego. Um jogo para entender por que os juros demoram a fazer efeito.',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Você é o Copom',
        url: `${SITE_ORIGIN}/economy/simulador/copom`,
        applicationCategory: 'EducationalApplication',
        inLanguage: 'pt-BR',
        isAccessibleForFree: true,
      },
    ],
  })
);

await write(
  'simulador/orcamento/index.html',
  page({
    path: '/economy/simulador/orcamento',
    title: "Adivinhe para onde vai o orçamento federal | King's Economy",
    description:
      'Chute quanto do orçamento federal vai para Previdência, servidores, Bolsa Família e ministérios, e compare com os números oficiais de 2026.',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Adivinhe o orçamento',
        url: `${SITE_ORIGIN}/economy/simulador/orcamento`,
        applicationCategory: 'EducationalApplication',
        inLanguage: 'pt-BR',
        isAccessibleForFree: true,
      },
    ],
  })
);

await write(
  'maquina-do-tempo/index.html',
  page({
    path: '/economy/maquina-do-tempo',
    title: "Máquina do tempo do real: corrija valores pela inflação | King's Economy",
    description:
      'Quanto valeria hoje um dinheiro de 1994, 2002 ou 2010? Corrija qualquer valor pelo IPCA desde o começo do Real e compare com o salário mínimo.',
  })
);

await write(
  'estados/index.html',
  page({
    path: '/economy/estados',
    title: "O Brasil por estado: desemprego e inflação | King's Economy",
    description:
      'Mapa interativo com a taxa de desemprego de cada estado e a inflação nas 16 áreas pesquisadas pelo IBGE, comparadas com a média do Brasil.',
  })
);

await write(
  'explorar/index.html',
  page({
    path: '/economy/explorar',
    title: "Explorar: jogos, calculadoras e referências | King's Economy",
    description:
      'Os jogos, as calculadoras e as referências do King\'s Economy num lugar só: simulador do Copom, orçamento federal, máquina do tempo do real, mapa por estado e glossário.',
  })
);

await write(
  'meu-progresso/index.html',
  page({
    path: '/economy/meu-progresso',
    title: "Meu progresso | King's Economy",
    description: 'Explicadores lidos, testes feitos, jogos jogados e selos conquistados no King\'s Economy.',
    noindex: true,
  })
);

for (const [slug, meta] of Object.entries(PAGE_TITLES)) {
  await write(
    `${slug}/index.html`,
    page({ path: `/economy/${slug}`, title: `${meta.title} | King's Economy`, description: meta.description })
  );
}

// Página inicial: o conteúdo entra depois da tela de abertura, que cobre a página até o
// React montar e substituir tudo. Sem JavaScript, a abertura some e o conteúdo aparece.
{
  const bootStart = template.indexOf('<div class="boot"');
  const scriptless = '<noscript><style>.boot { display: none !important; }</style></noscript>';
  const overlay = '<style>.boot { position: fixed; inset: 0; z-index: 9999; }</style>';
  const bodyClose = template.indexOf('</body>', bootStart);
  const rootEnd = template.lastIndexOf('</div>', bodyClose);
  if (bootStart < 0 || rootEnd < bootStart) throw new Error('Tela de abertura não encontrada em dist/index.html');
  const home = `${template.slice(0, rootEnd)}${render('/economy')}${template.slice(rootEnd)}`;
  await write('index.html', home.replace('</head>', `    ${overlay}\n    ${scriptless}\n  </head>`));
}

const newest = EXPLAINERS.map((e) => isoDate(e.updatedAt)).sort().pop();
const urls = [
  { loc: homeUrl },
  { loc: `${SITE_ORIGIN}${indexPath}`, lastmod: newest },
  ...EXPLAINERS.map((e) => ({ loc: `${SITE_ORIGIN}${explainerPath(e.slug)}`, lastmod: isoDate(e.updatedAt) })),
  { loc: `${SITE_ORIGIN}/economy/simulador/copom` },
  { loc: `${SITE_ORIGIN}/economy/simulador/orcamento` },
  { loc: `${SITE_ORIGIN}/economy/maquina-do-tempo` },
  { loc: `${SITE_ORIGIN}/economy/estados` },
  { loc: `${SITE_ORIGIN}/economy/explorar` },
  ...Object.keys(PAGE_TITLES).map((slug) => ({ loc: `${SITE_ORIGIN}/economy/${slug}` })),
];
await write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`
);

await rm(join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`Pré-renderizadas ${EXPLAINERS.length + 8 + Object.keys(PAGE_TITLES).length} páginas e o sitemap.`);
