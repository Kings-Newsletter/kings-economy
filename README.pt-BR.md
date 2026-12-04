<div align="center">

<img src="./public/favicon.svg" alt="King's Economy" width="96">

# King's Economy

### A economia do Brasil, explicada do zero.

A economia explicada de verdade, como extensão da seção de economia da King's Newsletter: a newsletter conta o que aconteceu, e aqui o leitor entende o que aquilo significa. Indicadores oficiais ao vivo, cotações da B3 e lições passo a passo para quem nunca estudou economia.

[English](./README.md) · **Português (Brasil)**

<br>

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Vercel](https://img.shields.io/badge/Vercel-Est%C3%A1tico-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)
[![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-blue?style=flat-square)](./LICENSE)
[![CI](https://github.com/Kings-Newsletter/kings-economy/actions/workflows/ci.yml/badge.svg)](https://github.com/Kings-Newsletter/kings-economy/actions/workflows/ci.yml)
[![Issues](https://img.shields.io/github/issues/Kings-Newsletter/kings-economy?style=flat-square)](https://github.com/Kings-Newsletter/kings-economy/issues)

</div>

---

## Sumário

- [Sobre](#sobre)
- [Funcionalidades](#funcionalidades)
- [Fontes de dados](#fontes-de-dados)
- [Tecnologias](#tecnologias)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como começar](#como-começar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Rotas](#rotas)
- [Verificações de qualidade](#verificações-de-qualidade)
- [Segurança](#segurança)
- [Publicação](#publicação)
- [Como contribuir](#como-contribuir)
- [Licença](#licença)

## Sobre

O King's Economy é a ramificação de economia da [King's Newsletter](https://kingsnewsletter.com), com identidade visual própria. Tem a cara e o ritmo de leitura de uma seção de economia de jornal, mas cada página foi escrita para iniciantes: termos técnicos abrem uma definição simples, cada seção começa com um resumo "Em uma frase" e as calculadoras deixam o leitor testar as ideias com os próprios números.

A interface é em português do Brasil e é publicada como **King's Economy**.

**Explore:** [Código-fonte](https://github.com/Kings-Newsletter/kings-economy) · [Relatar um problema](https://github.com/Kings-Newsletter/kings-economy/issues) · [King's Newsletter](https://kingsnewsletter.com)

## Funcionalidades

- **Indicadores oficiais ao vivo** — Selic, IPCA em 12 meses, dólar PTAX, PIB, desemprego e resultado primário, cada um com o último valor, a variação, um mini gráfico e a data da observação.
- **Faixa da bolsa (B3)** — o Ibovespa e as 20 ações mais negociadas numa faixa presa ao topo, que rola sozinha e à mão (toque, roda do mouse, arrastar ou setas), com botão de pausa.
- **Páginas de ações** — gráficos de preço e volume (5 dias, 1 mês, 3 meses), os números do dia explicados em linguagem simples, perfil da empresa e fontes oficiais (RI da empresa, B3, CVM, Portal do Investidor, B3 Educação).
- **Moedas** — dólar, euro, libra e bitcoin em reais, com histórico de 15 dias e mínima e máxima do dia.
- **Explicadores com página própria** — Selic, inflação pessoal, dólar e impostos, cada um em `/economy/explica/<tema>`, sempre na mesma estrutura: em uma frase, analogia, gráfico de 20 anos com dados do Banco Central, como funciona, o que muda pra você, mito ou fato e teste de três perguntas. As páginas são pré-renderizadas no build para o Google ler sem JavaScript.
- **Isso é alto ou baixo?** — Selic, IPCA, dólar e desemprego mostram a posição do valor atual nos últimos 20 anos ("maior que em 79% dos meses desde 2006"), com régua de mínimo, média e máximo. Os nomes levam ao explicador.
- **Saiu o dado: o que significa** — último resultado de IPCA, PIB, desemprego e Copom, com texto escrito a partir dos números oficiais (variação, comparação com a meta e com períodos anteriores, quem puxou). Dados das APIs do IBGE e do Banco Central, consultadas no navegador (`src/lib/releases.ts`).
- **Máquina do tempo do real** — em `/economy/maquina-do-tempo`: corrige qualquer valor pelo IPCA desde julho de 1994 e compara com o salário mínimo.
- **Brasil por estado** — em `/economy/estados`: mapa com o desemprego de cada estado (PNAD trimestral) e a inflação nas 16 áreas do IPCA, comparados com o Brasil.
- **Meu progresso e selos** — em `/economy/meu-progresso`: trilha, explicadores, testes e jogos concluídos, com 11 selos. Tudo fica só no navegador do leitor.
- **Explorar** — em `/economy/explorar`: jogos, calculadoras e referências agrupados numa página própria.
- **Pergunta do dia** — uma pergunta por dia na página inicial, a mesma para todo mundo, tirada dos testes dos explicadores e da trilha; conta a sequência de dias do leitor (com dois selos novos) e fica só no navegador.
- **Agenda que se atualiza** — quando a decisão ou o dado sai, o cartão da agenda continua por até 7 dias e mostra o número oficial, com link para a leitura completa em "Saiu o dado". No dia da divulgação, a página consulta de novo as fontes oficiais a cada 10 minutos enquanto a aba está visível, sem servidor e sem cron.
- **Busca** — lupa na barra do topo, tecla `/` ou Ctrl+K: procura em explicadores, glossário, lições, indicadores e páginas, tudo no navegador; resultados do glossário abrem a página já filtrada (`?q=`).
- **Compartilhar resultados** — testes, simulador do Copom, jogo do orçamento e máquina do tempo geram uma imagem 1080×1350 para as redes (ou baixam o arquivo).
- **Ouvir o explicador** — leitura em voz alta com a voz do próprio aparelho (Web Speech API).
- **Inscrição na newsletter** — formulário no rodapé que usa a rota `/api/subscribe` da King's Newsletter (funciona sob kingsnewsletter.com).
- **Celular** — barra de navegação inferior até 1080 px, com cinco itens (lei de Hick) e alvos grandes na zona do polegar (lei de Fitts); o "Mais" abre um painel colado à barra com as outras seções, sem menu lateral; indicadores, "Saiu o dado", agenda, explicadores e atalhos viram carrosséis horizontais; em Temas, o conteúdo abre logo abaixo do tema tocado.
- **Marcos nos gráficos** — crise de 2008, recessão de 2014–2016 (datação do Codace/FGV) e pandemia nos gráficos de 20 anos.
- **Agenda explicada** — próximas reuniões do Copom (calendário oficial do BC, em `src/data/agenda.ts`) e divulgações do IBGE (API de calendário do IBGE), com o que é e o que observar em cada uma. Sem previsões.
- **Simulador "Você é o Copom"** — em `/economy/simulador/copom`: oito reuniões para levar a inflação à meta, partindo dos dados oficiais de hoje ou de cenários fictícios. Modelo de brinquedo com as suposições escritas na página.
- **Jogo "Adivinhe o orçamento"** — em `/economy/simulador/orcamento`: o leitor chuta como se dividem as despesas primárias do governo federal e compara com os números oficiais de 2026 (`src/data/budget.ts`, com a fonte).
- **Trilha "Economia do zero"** — sete lições curtas, cada uma com resumo em uma frase, exemplo do dia a dia e um teste rápido. O progresso fica salvo no navegador.
- **Calculadoras** — inflação da sua cesta (em formato de cupom fiscal), despesa mensal com inflação, parcela de financiamento (Tabela Price), juro real (equação de Fisher) com gráfico e limite de gastos do arcabouço fiscal.
- **Glossário no texto** — termos como Selic, IPCA, PIB e spread abrem a definição ao tocar.
- **Responsivo e acessível** — barra compacta e navegação inferior no celular e no tablet, temas claro e escuro, navegação por teclado, foco visível e respeito à preferência de reduzir movimento.

## Fontes de dados

| Dado | Fonte | Observações |
| --- | --- | --- |
| Selic, IPCA, PTAX, resultado primário, desemprego | [Banco Central do Brasil — SGS](https://www3.bcb.gov.br/sgspub/) | API pública, consultada no navegador |
| PIB | [IBGE — SIDRA](https://sidra.ibge.gov.br/) | Usa a API v3 do IBGE como reserva |
| Moedas e bitcoin | [AwesomeAPI](https://docs.awesomeapi.com.br/) | Gratuita, sem chave |
| Cotações, histórico e perfil das empresas da B3 | [brapi](https://brapi.dev/) | Token opcional; valem os limites do plano gratuito |

Nenhum valor é inventado. Quando uma fonte não responde, o item aparece como indisponível. A série do resultado primário (SGS 5793) segue a convenção de necessidade de financiamento do setor público, em que positivo é déficit; o site traduz o número em "déficit" ou "superávit".

## Tecnologias

| Área | Tecnologias |
| --- | --- |
| Frontend | React 19, TypeScript (strict), Vite 6 |
| Estilo | CSS próprio com tokens de design, fontes WOFF2 hospedadas localmente (Space Grotesk, IBM Plex Sans, IBM Plex Mono) |
| Ícones e gráficos | Lucide, gráficos em SVG nativo |
| Hospedagem | Site estático na Vercel, sem funções no servidor |
| Qualidade | ESLint 9, project references do TypeScript, GitHub Actions |

## Estrutura do projeto

```text
.
├── public/                  # Arquivos estáticos (favicon)
├── scripts/
│   └── prerender.mjs        # Gera o HTML dos explicadores e o sitemap.xml depois do build
├── src/
│   ├── components/
│   │   ├── explainer/       # Página do explicador, gráfico histórico e teste
│   │   ├── layout/          # Cabeçalho, barra inferior, faixa da B3, rodapé
│   │   ├── sections/        # Seções da página inicial e página da ação
│   │   └── ui/              # Campos, termos do glossário, figuras, leituras de indicadores
│   ├── data/                # Conteúdo editorial, explicadores, lições e glossário
│   ├── lib/                 # Clientes de dados (BCB/IBGE, brapi, AwesomeAPI) e formatação
│   ├── App.tsx              # Rotas (caminho para explicadores, hash na página inicial)
│   ├── entry-server.tsx     # Entrada da pré-renderização
│   └── index.css            # Tokens de design e todos os estilos
├── .github/workflows/ci.yml # Lint, checagem de tipos e build
├── vercel.json
└── vite.config.ts           # Base /economy/
```

## Como começar

### Pré-requisitos

- [Node.js 20 ou mais recente](https://nodejs.org/)
- Um token da [brapi](https://brapi.dev/) para a faixa completa da B3 e as páginas de ações (opcional)

### Instalação

```bash
git clone https://github.com/Kings-Newsletter/kings-economy.git
cd kings-economy
npm install
cp .env.example .env
```

Preencha o `.env` (veja abaixo) e inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Abra [http://localhost:5173](http://localhost:5173).

### Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos, build de produção e pré-renderização dos explicadores e do `sitemap.xml` |
| `npm run typecheck` | Só a checagem de tipos |
| `npm run lint` | ESLint |
| `npm run preview` | Pré-visualiza o build de produção |

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `VITE_BRAPI_TOKEN` | Não | Token da brapi. Sem ele, só as quatro ações de demonstração (PETR4, VALE3, ITUB4, MGLU3). |

Variáveis com o prefixo `VITE_` vão para o JavaScript publicado.

## Rotas

A página inicial usa rotas por hash. Os explicadores têm caminho próprio, servido pelos arquivos pré-renderizados (regras no `vercel.json`):

| Rota | Página |
| --- | --- |
| `#/` e `#<seção>` | Página inicial e suas seções |
| `/economy/explica` | Lista de explicadores (pré-renderizada) |
| `/economy/explica/<tema>` | Um explicador (pré-renderizado) |
| `/economy/simulador/copom` | Simulador do Copom (pré-renderizado) |
| `/economy/simulador/orcamento` | Jogo "Adivinhe o orçamento" (pré-renderizado) |
| `/economy/no-seu-bolso`, `/mercados`, `/dinheiro-publico`, `/glossario` | Páginas próprias das calculadoras, mercados, limite de gastos e glossário (pré-renderizadas) |
| `#/acao/<código>` | Página da ação (por exemplo, `#/acao/PETR4` ou `#/acao/%5EBVSP`) |

## Verificações de qualidade

```bash
npm run lint
npm run build
```

O GitHub Actions roda lint, checagem de tipos e build a cada push e pull request para a `main`.

## Segurança

- **Token da brapi:** o site não tem servidor para os dados de mercado, então o `VITE_BRAPI_TOKEN` fica visível no JavaScript publicado e pode ser reutilizado por qualquer pessoa. O plano gratuito permite 15 mil requisições por mês, somando todos os visitantes; as respostas ficam 15 minutos em cache no navegador. Para manter o token privado, leve as chamadas da brapi para uma função serverless.
- **Segredos:** o repositório ignora os arquivos `.env`; configure as variáveis no provedor de hospedagem.

## Publicação

O projeto está pronto para a [Vercel](https://vercel.com/): o Vite gera o site estático em `dist/`. Se quiser, cadastre `VITE_BRAPI_TOKEN` em **Settings → Environment Variables** antes de publicar. As notícias do dia ficam na [King's Newsletter](https://kingsnewsletter.com).

## Como contribuir

Relatos de problemas e ideias são bem-vindos. [Abra uma issue](https://github.com/Kings-Newsletter/kings-economy/issues) antes de mudanças maiores e rode `npm run lint` e `npm run build` antes de enviar um pull request. O conteúdo educativo precisa continuar correto: nunca invente números e cite a fonte oficial.

## Licença

Este projeto está sob a [Licença MIT](./LICENSE).

---

<div align="center">

Parte da família <a href="https://kingsnewsletter.com">King's Newsletter</a>.

</div>
