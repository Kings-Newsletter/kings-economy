/**
 * Agenda explicada: os próximos eventos que mexem com a economia e o que observar em cada um.
 *
 * - Copom: calendário oficial do Banco Central, escrito aqui porque o BC não oferece API
 *   pública para ele. Fontes: Comunicado nº 43.383 (reuniões de 2026) e Comunicado
 *   nº 45.452 (reuniões de 2027). ATUALIZE quando o BC divulgar o calendário de 2028
 *   (costuma sair em junho do ano anterior).
 * - IBGE: datas buscadas na hora na API de calendário do IBGE (servicodados.ibge.gov.br).
 *
 * Os textos explicam o que é o evento e o que observar. Nunca trazem previsão de resultado.
 */

export type AgendaKind = 'copom' | 'ipca' | 'pib' | 'pnad';

/** Datas no formato aaaa-mm-dd; a decisão sai no segundo dia. */
export const COPOM_MEETINGS: Array<{ start: string; end: string }> = [
  { start: '2026-01-27', end: '2026-01-28' },
  { start: '2026-03-17', end: '2026-03-18' },
  { start: '2026-04-28', end: '2026-04-29' },
  { start: '2026-06-16', end: '2026-06-17' },
  { start: '2026-08-04', end: '2026-08-05' },
  { start: '2026-09-15', end: '2026-09-16' },
  { start: '2026-11-03', end: '2026-11-04' },
  { start: '2026-12-08', end: '2026-12-09' },
  { start: '2027-01-26', end: '2027-01-27' },
  { start: '2027-03-16', end: '2027-03-17' },
  { start: '2027-04-27', end: '2027-04-28' },
  { start: '2027-06-15', end: '2027-06-16' },
  { start: '2027-08-03', end: '2027-08-04' },
  { start: '2027-09-21', end: '2027-09-22' },
  { start: '2027-10-26', end: '2027-10-27' },
  { start: '2027-12-07', end: '2027-12-08' },
];

export const IBGE_ALIASES: Record<Exclude<AgendaKind, 'copom'>, string> = {
  ipca: 'indice-nacional-de-precos-ao-consumidor-amplo',
  pib: 'contas-nacionais-trimestrais',
  pnad: 'pesquisa-nacional-por-amostra-de-domicilios-continua-mensal',
};

export interface AgendaCopy {
  what: string;
  watch: string;
  explainer: string | null;
  /** Âncora da página inicial quando não há explicador. */
  anchor?: string;
  source: string;
}

export const AGENDA_COPY: Record<AgendaKind, AgendaCopy> = {
  copom: {
    what: 'O Banco Central decide a Selic. O comunicado com a decisão sai no início da noite do segundo dia; a ata, com os motivos, na terça-feira seguinte.',
    watch: 'Além do número, leia o comunicado: ele costuma indicar se os próximos passos tendem a ser de alta, de corte ou de pausa. É isso que mexe com os juros dos financiamentos.',
    explainer: 'selic',
    source: 'Banco Central',
  },
  ipca: {
    what: 'O IBGE divulga a inflação oficial do mês e o acumulado em 12 meses.',
    watch: 'Compare o acumulado em 12 meses com o teto da meta, de 4,5%. Depois veja quais grupos mais subiram: se forem os que pesam no seu orçamento, sua inflação está acima da média.',
    explainer: 'inflacao-pessoal',
    source: 'IBGE',
  },
  pib: {
    what: 'O IBGE mostra quanto a economia cresceu no trimestre, somando agropecuária, indústria e serviços.',
    watch: 'Olhe o crescimento sobre o trimestre anterior e quem puxou: agro forte com serviços fracos conta uma história diferente de consumo das famílias em alta.',
    explainer: null,
    anchor: '#indicadores',
    source: 'IBGE',
  },
  pnad: {
    what: 'O IBGE atualiza a taxa de desemprego da PNAD Contínua, medida em trimestres móveis.',
    watch: 'Veja também a renda média e a informalidade. Desemprego caindo com renda em queda é outra história do que desemprego caindo com salários subindo.',
    explainer: null,
    anchor: '#indicadores',
    source: 'IBGE',
  },
};
