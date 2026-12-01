/**
 * Explicadores do King's Economy. Cada um segue a mesma estrutura, nesta ordem:
 * em uma frase → pense assim (analogia) → o que os números mostram (gráfico com dado
 * oficial) → como funciona → o que muda pra você → mito ou fato → teste rápido → fontes.
 *
 * Cada explicador tem página própria em /economy/explica/<slug>, pré-renderizada no build
 * (scripts/prerender.ts) para aparecer no Google.
 *
 * Regra editorial: nenhum número é escrito à mão quando pode vir da fonte. Os gráficos
 * buscam a série no Banco Central na hora; o texto só traz fatos estáveis (regras, leis,
 * mecanismos). Ao mudar uma regra (meta de inflação, cronograma da reforma), atualize
 * o texto e o campo updatedAt.
 */

import type { EconomicSectionId } from '../types/economy';

export interface ExplainerChart {
  /** Código da série no SGS do Banco Central (sempre mensal). */
  sgs: number;
  /** Anos de histórico mostrados. */
  years: number;
  label: string;
  unit: 'percent' | 'brl';
  /** Como ler o gráfico, em uma ou duas frases. */
  caption: string;
  /** Linha de referência opcional (por exemplo, o centro da meta de inflação). */
  reference?: { value: number; label: string };
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  why: string;
}

export interface Explainer {
  slug: string;
  sectionId: EconomicSectionId;
  level: 'Iniciante' | 'Essencial' | 'Intermediário';
  readingMinutes: number;
  title: string;
  /** Resumo para o Google e para os cartões (até ~160 caracteres). */
  description: string;
  oneLiner: string;
  analogy: { title: string; paragraphs: string[] };
  chart?: ExplainerChart;
  howItWorks: string[];
  forYou: Array<{ title: string; text: string }>;
  myth: { myth: string; fact: string };
  quiz: QuizQuestion[];
  sources: Array<{ label: string; url: string }>;
  related: string[];
  /** dd/mm/aaaa: última revisão do texto. */
  updatedAt: string;
}

export const EXPLAINERS: Explainer[] = [
  {
    slug: 'selic',
    sectionId: 'juros-selic',
    level: 'Essencial',
    readingMinutes: 5,
    title: 'Selic: como os juros controlam a inflação sem tabelar preços',
    description:
      'O que é a taxa Selic, quem decide, por que ela sobe e desce e como isso chega à sua parcela, ao seu investimento e ao preço do supermercado.',
    oneLiner:
      'A Selic é o preço do dinheiro no Brasil: quando o Banco Central a aumenta, pegar emprestado fica mais caro, as pessoas compram menos a prazo e os preços perdem fôlego.',
    analogy: {
      title: 'Pense num termostato',
      paragraphs: [
        'A Selic funciona como o termostato da economia. Quando a casa esquenta demais (muita gente comprando, empresas reajustando preço sem medo), o Banco Central gira o botão para cima e encarece o crédito. Quando a casa esfria demais, gira para baixo.',
        'Só que é um termostato lento: entre girar o botão e a temperatura mudar passam vários meses. Por isso o Banco Central decide olhando para a inflação esperada lá na frente, não para a de hoje. Reclamar que "subiram os juros e a inflação não caiu na semana seguinte" é como reclamar do ar-condicionado um minuto depois de ligar.',
      ],
    },
    chart: {
      sgs: 4189,
      years: 20,
      label: 'Selic efetiva (média do mês, % ao ano)',
      unit: 'percent',
      caption:
        'Cada ponto é a Selic média de um mês. Os picos coincidem com períodos de inflação alta; os vales, com períodos de economia fraca e inflação controlada.',
    },
    howItWorks: [
      'O Copom (Comitê de Política Monetária, formado pela diretoria do Banco Central) se reúne oito vezes por ano, a cada cerca de 45 dias, e define a meta da Selic olhando as projeções de inflação.',
      'A Selic é a taxa que os bancos usam entre si e que o governo paga na dívida pública. Quando ela muda, o CDI acompanha quase colado, e os bancos ajustam o custo de empréstimos e o rendimento das aplicações.',
      'Com crédito mais caro e aplicação rendendo mais, famílias adiam compras a prazo e empresas adiam investimentos. Com crédito mais barato, acontece o contrário.',
      'Menos procura dá menos espaço para reajustes, e a inflação perde força. O alvo é a meta definida pelo Conselho Monetário Nacional: 3% ao ano pelo IPCA, com tolerância de 1,5 ponto para cima ou para baixo, apurada de forma contínua desde 2025.',
      'O efeito pleno leva, em geral, de 6 a 18 meses. É por isso que o Copom às vezes mantém os juros altos mesmo com a inflação já caindo.',
    ],
    forYou: [
      {
        title: 'Dívidas e parcelas',
        text: 'Financiamento de carro, empréstimo pessoal e crediário ficam mais caros quando a Selic sobe. Cartão de crédito rotativo e cheque especial já são caríssimos em qualquer cenário: são as primeiras dívidas a quitar.',
      },
      {
        title: 'Investimentos',
        text: 'Tesouro Selic, CDBs e outras aplicações atreladas ao CDI rendem mais com a Selic alta. Com a Selic em queda, o rendimento cai junto.',
      },
      {
        title: 'Emprego',
        text: 'Juros altos por muito tempo freiam a economia, e empresas que vendem menos contratam menos. É o custo do remédio contra a inflação.',
      },
      {
        title: 'Compras grandes',
        text: 'Se a Selic está caindo, financiamentos tendem a ficar mais baratos nos meses seguintes. Comparar o custo efetivo total (CET) entre bancos vale mais do que tentar adivinhar o Copom.',
      },
    ],
    myth: {
      myth: 'Quem decide a Selic é o presidente da República.',
      fact: 'Quem decide é o Copom, formado pela diretoria do Banco Central. Desde a Lei Complementar 179/2021, o Banco Central tem autonomia formal: presidente e diretores têm mandatos fixos que não coincidem com o do presidente da República. O governo, pelo Conselho Monetário Nacional, define a meta de inflação; o Banco Central escolhe os juros para cumpri-la.',
    },
    quiz: [
      {
        question: 'O Copom aumentou a Selic. O que tende a acontecer com o financiamento de um carro?',
        options: ['Fica mais caro', 'Fica mais barato', 'Não muda, porque é crédito de banco privado'],
        correctIndex: 0,
        why: 'Os bancos captam dinheiro a taxas que acompanham a Selic. Quando ela sobe, o custo deles sobe e é repassado ao crédito, inclusive nos bancos privados.',
      },
      {
        question: 'Quanto tempo uma mudança na Selic costuma levar para fazer efeito pleno na inflação?',
        options: ['No mesmo dia', 'De 6 a 18 meses', 'Uns 5 anos'],
        correctIndex: 1,
        why: 'O caminho passa por bancos, famílias e empresas, e cada etapa leva tempo. Por isso o Banco Central decide olhando a inflação projetada, não a de hoje.',
      },
      {
        question: 'Qual é a meta de inflação que o Banco Central persegue?',
        options: ['0%, inflação nenhuma', '3%, com tolerância de 1,5 ponto', '10%, para estimular a economia'],
        correctIndex: 1,
        why: 'A meta é definida pelo Conselho Monetário Nacional: 3% ao ano pelo IPCA, com intervalo de 1,5% a 4,5%. Inflação zero não é o objetivo, porque uma inflação baixa e estável ajuda a economia a se ajustar.',
      },
    ],
    sources: [
      { label: 'Banco Central: Copom', url: 'https://www.bcb.gov.br/controleinflacao/copom' },
      { label: 'Banco Central: taxa Selic', url: 'https://www.bcb.gov.br/controleinflacao/taxaselic' },
      { label: 'Banco Central: metas para a inflação', url: 'https://www.bcb.gov.br/controleinflacao/metainflacao' },
      { label: 'Lei Complementar 179/2021 (autonomia do Banco Central)', url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp179.htm' },
    ],
    related: ['inflacao-pessoal', 'dolar'],
    updatedAt: '01/12/2026',
  },
  {
    slug: 'inflacao-pessoal',
    sectionId: 'inflacao-custo-vida',
    level: 'Iniciante',
    readingMinutes: 4,
    title: 'Por que a sua inflação é diferente do IPCA',
    description:
      'O IPCA mede uma cesta média de compras. Entenda como ele é calculado e por que a inflação que você sente pode ser maior ou menor que a oficial.',
    oneLiner:
      'O IPCA mede o preço de uma cesta de compras média; como a sua cesta não é a média, a inflação que você sente pode ser bem maior ou bem menor que a oficial.',
    analogy: {
      title: 'Pense na média da turma',
      paragraphs: [
        'Se a média de notas da turma foi 7, isso não quer dizer que você tirou 7. Teve gente com 4 e gente com 10. O IPCA é a média da turma: um número que resume milhões de famílias diferentes.',
        'Quem mora de aluguel, tem filho em escola particular ou depende de carro para trabalhar tem uma "nota" própria. Quando o preço do que você mais compra sobe mais que o resto, a sua inflação passa da média, mesmo que o jornal diga que ela está comportada.',
      ],
    },
    chart: {
      sgs: 13522,
      years: 20,
      label: 'IPCA acumulado em 12 meses (%)',
      unit: 'percent',
      caption:
        'Cada ponto mostra quanto os preços subiram nos 12 meses anteriores. A linha tracejada marca o centro da meta atual. De 2005 a 2018 o centro foi de 4,5% e depois caiu aos poucos até 3%.',
      reference: { value: 3, label: 'Centro da meta atual: 3%' },
    },
    howItWorks: [
      'Todo mês o IBGE coleta preços de centenas de produtos e serviços em 16 áreas do país: dez regiões metropolitanas, Brasília e as capitais Goiânia, Campo Grande, Rio Branco, São Luís e Aracaju.',
      'A cesta representa famílias com renda de 1 a 40 salários mínimos. O peso de cada item vem da Pesquisa de Orçamentos Familiares (POF), que mostra em que as famílias gastam o dinheiro.',
      'Os itens são agrupados (alimentação, habitação, transportes, saúde, educação e outros), e cada grupo pesa conforme a fatia do orçamento médio que ocupa.',
      'Se a gasolina sobe 10% e pesa cerca de 5% da cesta, ela sozinha empurra o IPCA meio ponto para cima. Para quem não tem carro, esse meio ponto não existe; para quem roda muito, pesa bem mais.',
      'Por ser a medida oficial, o IPCA é o índice da meta de inflação e corrige aplicações como o Tesouro IPCA+. Reajustes de salário e aposentadoria costumam usar o INPC, que mira famílias de renda menor.',
    ],
    forYou: [
      {
        title: 'Aluguel e moradia',
        text: 'Contratos de aluguel costumam ser reajustados uma vez por ano por um índice combinado (IPCA ou IGP-M). Esse reajuste pode ficar bem longe da inflação do mês.',
      },
      {
        title: 'Filhos na escola',
        text: 'Mensalidades sobem quase todas de uma vez, no início do ano. Para quem paga escola, a inflação de fevereiro pesa bem mais do que a média.',
      },
      {
        title: 'Saúde e idade',
        text: 'Plano de saúde e remédios pesam mais no orçamento de quem é mais velho, e seus reajustes seguem regras próprias, independentes do IPCA.',
      },
      {
        title: 'Calcule a sua',
        text: 'O laboratório "Economia no seu bolso", na página inicial, monta a sua cesta e mostra a sua inflação pessoal com os pesos que você escolher.',
      },
    ],
    myth: {
      myth: 'Se a inflação caiu, os preços caíram.',
      fact: 'Inflação menor quer dizer que os preços sobem mais devagar, não que voltaram atrás. Preço caindo de verdade é deflação (taxa negativa), que é rara e quase sempre se limita a alguns itens, como alimentos em época de safra.',
    },
    quiz: [
      {
        question: 'A inflação dos últimos 12 meses foi de 4%, e seu salário subiu 4%. O que aconteceu com seu poder de compra?',
        options: ['Aumentou', 'Ficou praticamente igual', 'Caiu pela metade'],
        correctIndex: 1,
        why: 'O reajuste só repôs a alta média dos preços. Ganho real acontece quando o salário sobe acima da inflação; se a sua cesta subiu mais que a média, você pode até ter perdido.',
      },
      {
        question: 'Os alimentos subiram muito mais que o resto. Quem sente mais?',
        options: [
          'A família que gasta a maior parte da renda com comida',
          'A família que gasta pouco com comida',
          'Todo mundo sente igual, porque o IPCA é um só',
        ],
        correctIndex: 0,
        why: 'Quanto maior a fatia do orçamento, maior o impacto. Famílias de renda menor gastam proporcionalmente mais com comida, por isso sentem mais as altas dos alimentos.',
      },
      {
        question: 'O IPCA em 12 meses caiu de 5% para 4%. O que aconteceu com os preços?',
        options: ['Caíram 1%', 'Continuaram subindo, só que mais devagar', 'Ficaram congelados'],
        correctIndex: 1,
        why: 'Os preços ainda subiram 4% em 12 meses. O que caiu foi a velocidade da alta.',
      },
    ],
    sources: [
      {
        label: 'IBGE: IPCA, metodologia e resultados',
        url: 'https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html',
      },
      { label: 'Banco Central: metas para a inflação', url: 'https://www.bcb.gov.br/controleinflacao/metainflacao' },
    ],
    related: ['selic', 'dolar'],
    updatedAt: '01/12/2026',
  },
  {
    slug: 'dolar',
    sectionId: 'dolar-cambio',
    level: 'Intermediário',
    readingMinutes: 4,
    title: 'Por que o dólar afeta até o pãozinho',
    description:
      'Mesmo quem nunca comprou nada lá fora sente o dólar no dia a dia. Veja como o câmbio chega ao pão, à gasolina e à conta de luz.',
    oneLiner:
      'Muita coisa que você compra em reais tem preço formado em dólar lá fora, como trigo, petróleo, fertilizante e eletrônicos; quando o dólar sobe, esses preços sobem aqui também, mesmo sem você sair de casa.',
    analogy: {
      title: 'Siga o pãozinho',
      paragraphs: [
        'O pão da padaria começa no trigo, e uma parte grande do trigo consumido no Brasil é importada. O moinho paga em dólar, a farinha encarece, e o padeiro, que não trabalha de graça, repassa.',
        'A mesma história se repete com o diesel do caminhão que entrega o pão, o fertilizante da lavoura e a peça da máquina da fábrica. O dólar não aparece na etiqueta, mas está escondido em várias etapas do caminho.',
      ],
    },
    chart: {
      sgs: 3698,
      years: 20,
      label: 'Dólar comercial (média do mês, R$ por US$)',
      unit: 'brl',
      caption:
        'Cada ponto é a cotação média de um mês. Saltos fortes costumam coincidir com crises, sustos fiscais ou mudanças nos juros lá fora.',
    },
    howItWorks: [
      'Commodities como trigo, soja, milho, petróleo e minério têm preço formado em dólar no mercado internacional.',
      'Se o dólar sobe, vender para fora rende mais reais. O produtor só aceita vender aqui por um preço parecido, e o preço interno acompanha o de fora.',
      'Insumos importados, como fertilizantes, peças e componentes eletrônicos, encarecem a produção nacional, e parte disso chega ao consumidor.',
      'Esse repasse se chama pass-through cambial. Ele é parcial e leva meses: uma alta de 10% no dólar não vira 10% de inflação.',
      'O que move o dólar: a diferença entre os juros daqui e os de fora, a confiança nas contas públicas, o preço das commodities que o Brasil exporta e o humor dos investidores no mundo. A PTAX, cotação de referência, é calculada pelo Banco Central a partir de quatro consultas ao mercado ao longo do dia.',
    ],
    forYou: [
      {
        title: 'Combustível',
        text: 'O petróleo é cotado em dólar, e isso pesa no preço da gasolina e do diesel. A política de preços da Petrobras pode suavizar a variação, mas não a elimina.',
      },
      {
        title: 'Viagem e compras internacionais',
        text: 'Compras no cartão em moeda estrangeira são convertidas pela cotação do dia do pagamento e ainda pagam IOF. Dólar em alta é aumento de preço direto.',
      },
      {
        title: 'Eletrônicos',
        text: 'Celulares, computadores e peças têm muitos componentes importados. Reajustes costumam aparecer nos lançamentos e nas reposições de estoque.',
      },
      {
        title: 'Quem ganha',
        text: 'Exportadores, como agronegócio e mineração, recebem mais reais por dólar vendido. Cidades que vivem de exportação sentem o dólar alto como uma ajuda.',
      },
    ],
    myth: {
      myth: 'Dólar alto é sempre ruim para o Brasil.',
      fact: 'Depende de quem você é. Encarece importados e viagens e pressiona a inflação, mas ajuda exportadores e o turismo que recebe estrangeiros. O que costuma fazer mais estrago é a variação brusca, que bagunça o planejamento de todo mundo.',
    },
    quiz: [
      {
        question: 'O dólar subiu 10% em um mês. O que tende a acontecer com o preço do pão?',
        options: ['Sobe 10% na mesma semana', 'Sobe um pouco, com alguns meses de atraso', 'Não muda, porque o pão é feito no Brasil'],
        correctIndex: 1,
        why: 'O trigo importado encarece, mas ele é só parte do custo do pão (há aluguel, salário e energia). O repasse é parcial e leva tempo.',
      },
      {
        question: 'Quem tende a ganhar com o dólar alto?',
        options: ['Quem vai viajar para os Estados Unidos', 'Um produtor de soja que exporta', 'Quem compra eletrônicos importados'],
        correctIndex: 1,
        why: 'O exportador vende em dólar e gasta boa parte dos custos em reais. Cada dólar vendido vale mais reais.',
      },
      {
        question: 'O que é a PTAX?',
        options: [
          'Um imposto sobre compras no exterior',
          'A cotação de referência do dólar, calculada pelo Banco Central',
          'A taxa que a casa de câmbio cobra',
        ],
        correctIndex: 1,
        why: 'A PTAX é a média de quatro consultas ao mercado feitas pelo Banco Central durante o dia. Ela serve de referência para contratos e para o comércio exterior.',
      },
    ],
    sources: [
      { label: 'Banco Central: cotações e boletins (PTAX)', url: 'https://www.bcb.gov.br/estabilidadefinanceira/historicocotacoes' },
      { label: 'Banco Central: séries temporais (SGS)', url: 'https://www3.bcb.gov.br/sgspub/' },
    ],
    related: ['inflacao-pessoal', 'selic'],
    updatedAt: '01/12/2026',
  },
  {
    slug: 'impostos',
    sectionId: 'impostos-fiscal',
    level: 'Essencial',
    readingMinutes: 5,
    title: 'Onde você realmente paga imposto (e o que muda com a reforma)',
    description:
      'Você paga imposto toda vez que compra algo, não só no Imposto de Renda. Entenda tributos diretos e indiretos e o cronograma da reforma tributária.',
    oneLiner:
      'Você paga imposto toda vez que compra alguma coisa, não só quando acerta as contas com o Imposto de Renda: no Brasil, a maior fatia da arrecadação vem de tributos embutidos no preço do que se consome.',
    analogy: {
      title: 'Pense nos 10% do garçom',
      paragraphs: [
        'Imposto direto é como uma conta que chega com seu nome: o boleto do IPVA, o carnê do IPTU, o desconto do Imposto de Renda no contracheque. Você vê, sabe quanto é e reclama na hora.',
        'Imposto indireto é como os 10% do garçom quando já vêm somados no preço do prato: você paga sem perceber. ICMS, ISS, PIS e Cofins estão dentro do preço do arroz, da conta de luz e do streaming.',
      ],
    },
    howItWorks: [
      'Tributos diretos incidem sobre renda e patrimônio: Imposto de Renda, IPTU, IPVA. Quem tem mais renda ou mais patrimônio paga mais.',
      'Tributos indiretos incidem sobre o consumo e vêm embutidos no preço: ICMS (estadual), ISS (municipal), PIS, Cofins e IPI (federais). A nota fiscal mostra uma estimativa de quanto do preço é imposto, por exigência da Lei 12.741/2012.',
      'Como quem ganha menos gasta quase tudo o que recebe consumindo, os impostos sobre consumo pesam, em proporção da renda, mais para essas famílias. Os economistas chamam isso de sistema regressivo.',
      'A reforma tributária (Emenda Constitucional 132/2023, regulamentada pela Lei Complementar 214/2025) troca cinco tributos sobre consumo por um IVA dual: a CBS, federal, e o IBS, de estados e municípios.',
      'Cronograma: 2026 é o ano de teste, com CBS de 0,9% e IBS de 0,1% destacados na nota. Em 2027 a CBS passa a ser cobrada e PIS e Cofins acabam. De 2029 a 2032, ICMS e ISS diminuem aos poucos, e em 2033 deixam de existir.',
    ],
    forYou: [
      {
        title: 'Olhe a nota fiscal',
        text: 'O campo "valor aproximado dos tributos" mostra quanto do que você pagou foi imposto. Em alguns produtos passa de um terço do preço.',
      },
      {
        title: 'Isento de IR não é isento de imposto',
        text: 'Mesmo quem não paga Imposto de Renda paga ICMS no supermercado, na conta de luz e no combustível.',
      },
      {
        title: 'O que a reforma promete',
        text: 'Cesta básica nacional com alíquota zero, devolução de parte do imposto (cashback) para famílias de baixa renda inscritas no CadÚnico e fim da cobrança de imposto sobre imposto.',
      },
      {
        title: 'O que ainda não está definido',
        text: 'A alíquota final de referência do IVA ainda depende de cálculos e revisões previstos em lei. Desconfie de quem anuncia o número exato como certo.',
      },
    ],
    myth: {
      myth: 'Quem é isento de Imposto de Renda não paga imposto.',
      fact: 'Paga, e muito, só que embutido no preço de tudo o que compra. Para famílias de renda menor, os tributos sobre consumo costumam ser a maior parte do que pagam ao governo.',
    },
    quiz: [
      {
        question: 'Qual destes é um tributo indireto, embutido no preço?',
        options: ['IPVA', 'ICMS', 'IPTU'],
        correctIndex: 1,
        why: 'O ICMS é cobrado sobre a circulação de mercadorias e alguns serviços, e vem dentro do preço. IPVA e IPTU chegam com seu nome, sobre patrimônio.',
      },
      {
        question: 'Por que impostos sobre consumo pesam mais, em proporção, para quem ganha menos?',
        options: [
          'Porque o imposto é mais alto para eles',
          'Porque eles gastam quase toda a renda consumindo',
          'Porque eles não declaram Imposto de Renda',
        ],
        correctIndex: 1,
        why: 'A alíquota é a mesma para todos, mas quem consome quase toda a renda entrega uma fatia maior dela em imposto do que quem consegue poupar ou investir parte do que ganha.',
      },
      {
        question: 'Com a reforma tributária, o que a CBS substitui?',
        options: ['O Imposto de Renda', 'PIS e Cofins', 'O IPTU'],
        correctIndex: 1,
        why: 'A CBS é a parte federal do novo IVA e substitui PIS e Cofins a partir de 2027. O IBS, de estados e municípios, substitui ICMS e ISS até 2033.',
      },
    ],
    sources: [
      {
        label: 'Ministério da Fazenda: reforma tributária',
        url: 'https://www.gov.br/fazenda/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria',
      },
      { label: 'Emenda Constitucional 132/2023', url: 'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc132.htm' },
      { label: 'Lei Complementar 214/2025', url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm' },
    ],
    related: ['inflacao-pessoal', 'selic'],
    updatedAt: '01/12/2026',
  },
];

export const findExplainer = (slug: string) => EXPLAINERS.find((e) => e.slug === slug) ?? null;

export const SITE_ORIGIN = 'https://kingsnewsletter.com';
export const explainerPath = (slug: string) => `/economy/explica/${slug}`;
