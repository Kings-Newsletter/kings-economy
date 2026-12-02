<div align="center">

<img src="./public/favicon.svg" alt="King's Economy" width="96">

# King's Economy

### Brazil's economy, explained from scratch.

Economics actually explained, as an extension of King's Newsletter's economy section: the newsletter reports what happened, and this site explains what it means. Live official indicators, B3 market data, and step-by-step lessons for people who never studied economics.

**English** · [Português (Brasil)](./README.pt-BR.md)

<br>

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Vercel](https://img.shields.io/badge/Vercel-Static-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)
[![CI](https://github.com/Kings-Newsletter/kings-economy/actions/workflows/ci.yml/badge.svg)](https://github.com/Kings-Newsletter/kings-economy/actions/workflows/ci.yml)
[![GitHub issues](https://img.shields.io/github/issues/Kings-Newsletter/kings-economy?style=flat-square)](https://github.com/Kings-Newsletter/kings-economy/issues)

</div>

---

## Contents

- [About](#about)
- [Features](#features)
- [Data sources](#data-sources)
- [Technology stack](#technology-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Routes](#routes)
- [Quality checks](#quality-checks)
- [Security notes](#security-notes)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## About

King's Economy is the economics branch of [King's Newsletter](https://kingsnewsletter.com), with its own visual identity. It looks and reads like the economics section of a newspaper, but every page is written for beginners: technical terms open a plain-language definition, each section starts with a one-sentence summary, and calculators let readers test ideas with their own numbers.

The interface is in Brazilian Portuguese and is published as **King's Economy**.

**Explore:** [Source code](https://github.com/Kings-Newsletter/kings-economy) · [Report an issue](https://github.com/Kings-Newsletter/kings-economy/issues) · [King's Newsletter](https://kingsnewsletter.com)

## Features

- **Live official indicators** — Selic, 12-month IPCA, PTAX dollar, GDP, unemployment, and the primary fiscal result, each with its latest value, change, sparkline, and observation date.
- **B3 market ticker** — Ibovespa and the 20 most traded stocks in a sticky strip that scrolls automatically and manually (touch, wheel, drag, or arrow buttons), with a pause control.
- **Stock pages** — price and volume charts (5 days, 1 month, 3 months), daily figures explained in plain language, company profile, and official sources (company IR site, B3, CVM, Portal do Investidor, B3 Educação).
- **Currencies** — US dollar, euro, pound sterling, and bitcoin in reais, with 15-day history and intraday range.
- **Explainer pages** — Selic, personal inflation, the dollar, and taxes, each at `/economy/explica/<topic>`, always in the same structure: one sentence, an analogy, a 20-year chart from Central Bank data, how it works, what changes for you, myth or fact, and a three-question quiz. Pages are prerendered at build time so search engines can read them without JavaScript.
- **Is this high or low?** — Selic, IPCA, the dollar, and unemployment show where today's value sits in the last 20 years, with a min/mean/max ruler. Names link to the explainer.
- **"The data is out: what it means"** — latest IPCA, GDP, unemployment, and Copom result, with text generated from the official numbers (`src/lib/releases.ts`).
- **Time machine for the real** — at `/economy/maquina-do-tempo`: adjusts any amount for IPCA inflation since July 1994 and compares with the minimum wage.
- **Brazil by state** — at `/economy/estados`: map of unemployment by state and inflation in the 16 IPCA areas.
- **My progress and badges** — at `/economy/meu-progresso`, stored only in the reader's browser.
- **Explore** — at `/economy/explorar`: games, calculators and references grouped on their own page.
- **Question of the day** — one question a day on the home page, the same for everyone, drawn from the explainer tests and the basics track; tracks the reader's streak (with two new badges), stored only in the browser.
- **Agenda that updates itself** — once a decision or release comes out, its agenda card stays up to 7 days and shows the official number, with a link to the full reading in "Saiu o dado". On release day the page re-checks the official sources every 10 minutes while the tab is visible — no server, no cron.
- **Search** — magnifier in the top bar, `/` or Ctrl+K: searches explainers, glossary, lessons, indicators and pages entirely in the browser; glossary results open the glossary already filtered (`?q=`).
- **Share results** — quizzes and games generate a 1080×1350 image to share or download.
- **Listen** — explainers read aloud with the device's own voice (Web Speech API).
- **Newsletter signup** — footer form using King's Newsletter's `/api/subscribe` route.
- **Mobile** — bottom navigation up to 1080px with five items (Hick's law) and large thumb-zone targets (Fitts's law); "Mais" opens a panel attached to the bar with every other section, so there is no side drawer; card collections become horizontal carousels; topics open inline as an accordion.
- **Chart milestones** — 2008 crisis, the 2014–2016 recession (Codace/FGV dating), and the pandemic.
- **Explained calendar** — upcoming Copom meetings (official Central Bank calendar, in `src/data/agenda.ts`) and IBGE releases (IBGE calendar API), with what each one is and what to watch. No forecasts.
- **"You are the Copom" simulator** — at `/economy/simulador/copom`: eight meetings to bring inflation to target, starting from today's official data or fictional scenarios. A toy model with its assumptions spelled out on the page.
- **"Guess the budget" game** — at `/economy/simulador/orcamento`: readers guess how federal primary spending splits and compare with official 2026 figures (`src/data/budget.ts`, with its source).
- **"Economy from scratch" path** — seven short lessons, each with a one-sentence summary, an everyday example, and a quick quiz. Progress is saved in the browser.
- **Calculators** — personal inflation basket (styled as a receipt), monthly expense under inflation, loan installments (Price table), real interest rate (Fisher equation) with a chart, and Brazil's fiscal framework spending limit.
- **Inline glossary** — terms such as Selic, IPCA, GDP, and spread open their definition on tap.
- **Responsive and accessible** — compact app bar and bottom navigation on phones and tablets, light and dark themes, keyboard navigation, visible focus, and reduced-motion support.

## Data sources

| Data | Source | Notes |
| --- | --- | --- |
| Selic, IPCA, PTAX, primary result, unemployment | [Banco Central do Brasil — SGS](https://www3.bcb.gov.br/sgspub/) | Public API, called from the browser |
| GDP | [IBGE — SIDRA](https://sidra.ibge.gov.br/) | Falls back to IBGE API v3 |
| Currencies and bitcoin | [AwesomeAPI](https://docs.awesomeapi.com.br/) | Free, no key |
| B3 quotes, history, and company profiles | [brapi](https://brapi.dev/) | Token optional; free plan limits apply |

No value is invented. When a source does not respond, the item is shown as unavailable. The primary fiscal result series (SGS 5793) uses the public-sector borrowing requirement convention, where positive means deficit; the site translates it into "deficit" or "surplus".

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript (strict), Vite 6 |
| Styling | Hand-written CSS with design tokens, self-hosted fonts via Fontsource (Source Serif 4, Atkinson Hyperlegible Next) |
| Icons and charts | Lucide, native SVG charts |
| Hosting | Static site on Vercel, no server functions |
| Quality | ESLint 9, TypeScript project references, GitHub Actions |

## Project structure

```text
.
├── scripts/
│   └── prerender.mjs        # Builds explainer HTML and sitemap.xml after the build
├── public/                  # Static assets (favicon)
├── src/
│   ├── components/
│   │   ├── explainer/       # Explainer page, history chart, and quiz
│   │   ├── layout/          # Header, bottom navigation, B3 ticker, footer
│   │   ├── sections/        # Home sections and stock page
│   │   └── ui/              # Fields, glossary terms, figures, indicator readings
│   ├── data/                # Editorial content, lessons, and glossary
│   ├── lib/                 # Data clients (BCB/IBGE, brapi, AwesomeAPI) and formatting
│   ├── entry-server.tsx     # Prerendering entry
│   ├── App.tsx              # Hash-based routing
│   └── index.css            # Design tokens and all styles
├── .github/workflows/ci.yml # Lint, type check, and build
├── vercel.json
└── vite.config.ts           # /economy/ base path
```

## Getting started

### Prerequisites

- [Node.js 20 or newer](https://nodejs.org/)
- A [brapi](https://brapi.dev/) token for the full B3 ticker and stock pages (optional)

### Installation

```bash
git clone https://github.com/Kings-Newsletter/kings-economy.git
cd kings-economy
npm install
cp .env.example .env
```

Fill in `.env` (see below), then start the development server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Type check, production build, and prerendering of the explainers and `sitemap.xml` |
| `npm run typecheck` | Type check only |
| `npm run lint` | ESLint |
| `npm run preview` | Preview the production build |

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_BRAPI_TOKEN` | No | brapi token. Without it, only the four demo stocks (PETR4, VALE3, ITUB4, MGLU3) are shown. |

Variables prefixed with `VITE_` are embedded in the published JavaScript.

## Routes

The home page uses hash routes. Explainers have their own paths, served from prerendered files (rules in `vercel.json`):

| Route | Page |
| --- | --- |
| `#/` and `#<section>` | Home and its sections |
| `/economy/explica` | Explainer list (prerendered) |
| `/economy/explica/<topic>` | One explainer (prerendered) |
| `/economy/simulador/copom` | Copom simulator (prerendered) |
| `/economy/simulador/orcamento` | "Guess the budget" game (prerendered) |
| `/economy/no-seu-bolso`, `/mercados`, `/dinheiro-publico`, `/glossario` | Standalone pages for calculators, markets, the spending cap, and the glossary (prerendered) |
| `#/acao/<ticker>` | Stock page (for example, `#/acao/PETR4` or `#/acao/%5EBVSP`) |

## Quality checks

```bash
npm run lint
npm run build
```

GitHub Actions runs lint, type check, and build on every push and pull request to `main`.

## Security notes

- **brapi token:** the site has no server for market data, so `VITE_BRAPI_TOKEN` is visible in the published JavaScript and can be reused by anyone. The free plan allows 15,000 requests per month across all visitors; responses are cached in the browser for 15 minutes. To keep the token private, move brapi calls to a serverless function.
- **Secrets:** the repository ignores `.env` files; configure variables in the hosting provider.

## Deployment

The project is ready for [Vercel](https://vercel.com/): Vite builds the static site into `dist/`. Optionally add `VITE_BRAPI_TOKEN` under **Settings → Environment Variables** before deploying. Daily news lives in [King's Newsletter](https://kingsnewsletter.com).

## Contributing

Bug reports and ideas are welcome. Please [open an issue](https://github.com/Kings-Newsletter/kings-economy/issues) before larger changes, and run `npm run lint` and `npm run build` before submitting a pull request. Educational content must stay accurate: never invent figures, and cite the official source.

## License

This project is licensed under the [MIT License](./LICENSE).

---

<div align="center">

Part of the <a href="https://kingsnewsletter.com">King's Newsletter</a> family.

</div>
