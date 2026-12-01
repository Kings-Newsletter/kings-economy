/**
 * Despesas primárias do governo federal em 2026, por grupo, em R$ bilhões.
 *
 * Fonte: Informativo conjunto das Consultorias de Orçamento da Câmara e do Senado sobre o
 * PLOA 2027, tabela "Resultados fiscais do governo central", coluna "Reprogramação 2026".
 * Total: R$ 2.645,6 bilhões, 19,3% do PIB. Não inclui transferências a estados e municípios
 * nem os juros da dívida (que são despesa financeira, não primária).
 *
 * ATUALIZE quando sair o número fechado de 2026 (Resultado do Tesouro Nacional) ou ao
 * trocar para o orçamento de 2027.
 */

export interface BudgetGroup {
  id: string;
  name: string;
  billions: number;
  mandatory: boolean;
  what: string;
}

export const BUDGET_YEAR = 2026;
export const BUDGET_TOTAL = 2645.6;
export const BUDGET_GDP_SHARE = 19.3;
export const BUDGET_SOURCE = {
  label: 'Consultorias de Orçamento da Câmara e do Senado: informativo conjunto sobre o PLOA 2027 (coluna Reprogramação 2026)',
  url: 'https://www.congressonacional.leg.br/documents/150599582/159576811/Informativo_conjunto.pdf/9448d8dd-b0d1-454a-bcd1-33693eb57d3b',
};

export const BUDGET_GROUPS: BudgetGroup[] = [
  {
    id: 'previdencia',
    name: 'Previdência (INSS)',
    billions: 1133.0,
    mandatory: true,
    what: 'Aposentadorias, pensões e auxílios pagos pelo INSS a quem trabalhou no setor privado. As regras estão na Constituição e em lei, e o gasto cresce com o número de beneficiários e com o salário mínimo, que é o piso dos benefícios.',
  },
  {
    id: 'pessoal',
    name: 'Servidores federais',
    billions: 449.9,
    mandatory: true,
    what: 'Salários de servidores civis e militares da União, ativos e aposentados, mais as contribuições que o governo paga como empregador.',
  },
  {
    id: 'outras',
    name: 'Outras despesas obrigatórias',
    billions: 455.4,
    mandatory: true,
    what: 'BPC (benefício a idosos e pessoas com deficiência de baixa renda), abono salarial, seguro-desemprego, complementação da União ao Fundeb, sentenças judiciais e subsídios, entre outras.',
  },
  {
    id: 'fluxo',
    name: 'Bolsa Família, saúde e afins',
    billions: 381.0,
    mandatory: true,
    what: 'Despesas obrigatórias cujo ritmo de pagamento o governo administra mês a mês (no jargão, "com controle de fluxo"), como o Bolsa Família e boa parte dos gastos com saúde.',
  },
  {
    id: 'discricionarias',
    name: 'Ministérios (custeio e obras)',
    billions: 188.5,
    mandatory: false,
    what: 'Manutenção de universidades e hospitais federais, obras, bolsas, fiscalização e o dia a dia dos ministérios. É a parte que o governo escolhe a cada ano, e a primeira a ser bloqueada quando falta espaço no limite de gastos.',
  },
  {
    id: 'emendas',
    name: 'Emendas de parlamentares',
    billions: 37.8,
    mandatory: false,
    what: 'Emendas individuais e de bancada de deputados e senadores que o governo é obrigado a pagar (por isso "impositivas"). Saem da parte não obrigatória do orçamento.',
  },
];
