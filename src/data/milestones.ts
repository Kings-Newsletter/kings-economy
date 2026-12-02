/**
 * Marcos históricos desenhados nos gráficos de 20 anos dos explicadores.
 * Só fatos datados por fonte reconhecida:
 * - Recessão de 2014–2016: datação mensal do Codace/FGV, de abril de 2014 a dezembro de 2016.
 * - Crise financeira global: quebra do Lehman Brothers, setembro de 2008.
 * - Pandemia: primeiro caso confirmado no Brasil e decretação da pandemia pela OMS, março de 2020.
 */
export interface Milestone {
  /** aaaa-mm (início) */
  from: string;
  /** aaaa-mm (fim) para faixas; ausente para marcos pontuais */
  to?: string;
  label: string;
  short: string;
}

export const MILESTONES: Milestone[] = [
  { from: '2008-09', label: 'Crise financeira global', short: 'Crise 2008' },
  { from: '2014-04', to: '2016-12', label: 'Recessão 2014–2016', short: 'Recessão' },
  { from: '2020-03', label: 'Pandemia', short: 'Pandemia' },
];
