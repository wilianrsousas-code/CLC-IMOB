/**
 * Motor de simulação educativa do programa Minha Casa, Minha Vida (MCMV).
 *
 * IMPORTANTE (CONFORMIDADE):
 * Os parâmetros abaixo são referenciais educativos para planejamento financeiro inicial
 * (região Sudeste / SP), baseados em diretrizes públicas do programa habitacional.
 * Taxas efetivas (CET), subsídios, tetos municipais, seguros obrigatórios (MIP/DFI)
 * e aprovação de crédito dependem exclusivamente de análise oficial da Caixa Econômica
 * Federal ou instituição financeira habilitada.
 *
 * Fontes oficiais (conferidas em 29/12/2026):
 * - Faixas de renda: Portaria MCID nº 333, de 30/03/2026 (DOU 01/04/2026).
 * - Juros, tetos e subsídio: página "Minha Casa, Minha Vida - Linha Financiada" do Ministério
 *   das Cidades (gov.br/cidades), atualizada em 28/10/2026. Usamos a coluna S/SE/CO, porque o
 *   site atende municípios de SP. Cotista do FGTS tem juros menores só nas faixas de renda que
 *   a tabela oficial separa (até R$ 3.500).
 * - Teto das Faixas 1 e 2: de R$ 210 mil a R$ 275 mil conforme o município (tabela da Caixa
 *   por município). Usamos R$ 275 mil, o máximo; o teto real da cidade pode ser menor.
 * - Subsídio: até R$ 55 mil fora da Região Norte, para renda até R$ 5.000. A fórmula oficial
 *   não é pública: a curva abaixo é só uma estimativa do site.
 * - Em 17/12/2026 o Conselho Curador do FGTS aprovou juros menores (Faixa 3 de R$ 5.000 a
 *   R$ 7.600: 7,5%; Classe Média até R$ 11.600: 9%) e tetos maiores para as Faixas 1 e 2
 *   (até R$ 290 mil), ainda sem data de vigência publicada. NÃO aplicados aqui.
 */

export type McmvBracketId = 'faixa-1' | 'faixa-2' | 'faixa-3' | 'faixa-4' | 'sbpe';
export type AmortizationSystem = 'price' | 'sac';

export interface McmvSimulationInput {
  primaryIncome: number;
  coBuyerIncome: number;
  propertyValue: number;
  cashDownPayment: number;
  fgtsBalance: number;
  termMonths: number;
  system: AmortizationSystem;
  hasFgts3Years: boolean;
  alreadyOwnsProperty: boolean;
  city: string;
}

export interface McmvBracketInfo {
  id: McmvBracketId;
  name: string;
  incomeRangeLabel: string;
  propertyCap: number;
  baseAnnualRate: number;
  rateRangeLabel: string;
  fgtsDiscount: number;
  eligibleForSubsidy: boolean;
  isMcmv: boolean;
  shortNote: string;
}

export interface ViabilityAction {
  id: string;
  label: string;
  description: string;
  patch: Partial<McmvSimulationInput>;
}

export interface McmvSimulationResult {
  totalIncome: number;
  bracket: McmvBracketInfo;
  effectiveAnnualRate: number;
  estimatedSubsidy: number;
  totalEntryResources: number; // entrada própria + FGTS + subsídio indicativo
  financedAmount: number;
  ltvPercent: number; // percentual financiado sobre o valor do imóvel
  maxRecommendedFinanced: number; // referência de 80% do valor do imóvel
  entryShortfall: number;
  priceInstallment: number;
  sacFirstInstallment: number;
  sacLastInstallment: number;
  selectedFirstInstallment: number;
  selectedTotalPaid: number;
  incomeCommitmentPercent: number;
  maxAllowedInstallment: number; // 30% da renda familiar bruta
  monthlyDifferenceToLimit: number; // positivo = folga; negativo = excedente
  commitmentStatus: 'confortavel' | 'atencao' | 'excede';
  exceedsPropertyCap: boolean;
  blockedByExistingProperty: boolean;
  estimatedClosingCosts: number; // estimativa educativa de ITBI + cartório (~3% a 4%, com nota sobre desconto 1º imóvel)
  suggestions: ViabilityAction[];
}

/**
 * Juros nominais oficiais (a.a.), coluna S/SE/CO da tabela do Ministério das Cidades
 * (atualizada em 28/10/2026). "cotista" vale só onde a tabela separa cotista de não cotista.
 */
const OFFICIAL_RATE_TABLE_SE: { maxIncome: number; cotista: number; naoCotista: number }[] = [
  { maxIncome: 2160, cotista: 0.0425, naoCotista: 0.0475 },
  { maxIncome: 2850, cotista: 0.045, naoCotista: 0.05 },
  { maxIncome: 3200, cotista: 0.0475, naoCotista: 0.0525 },
  { maxIncome: 3500, cotista: 0.05, naoCotista: 0.055 },
  { maxIncome: 4000, cotista: 0.06, naoCotista: 0.06 },
  { maxIncome: 5000, cotista: 0.07, naoCotista: 0.07 },
  { maxIncome: 9600, cotista: 0.0816, naoCotista: 0.0816 },
  { maxIncome: 13000, cotista: 0.1, naoCotista: 0.1 },
];

export function officialMcmvRate(totalIncome: number, cotistaFgts: boolean): number | null {
  const row = OFFICIAL_RATE_TABLE_SE.find((r) => totalIncome <= r.maxIncome);
  if (!row) return null;
  return cotistaFgts ? row.cotista : row.naoCotista;
}

export const MCMV_BRACKETS: McmvBracketInfo[] = [
  {
    id: 'faixa-1',
    name: 'Faixa 1',
    incomeRangeLabel: 'Até R$ 3.200 / mês',
    propertyCap: 275000,
    baseAnnualRate: 0.0475,
    rateRangeLabel: '4,25% a 5,25% a.a. (menor para cotista FGTS)',
    fgtsDiscount: 0.005,
    eligibleForSubsidy: true,
    isMcmv: true,
    shortNote: 'Condições mais acessíveis de juros e maior potencial de subsídio habitacional.',
  },
  {
    id: 'faixa-2',
    name: 'Faixa 2',
    incomeRangeLabel: 'R$ 3.200,01 a R$ 5.000 / mês',
    propertyCap: 275000,
    baseAnnualRate: 0.055,
    rateRangeLabel: '5,00% a 7,00% a.a., conforme a renda',
    fgtsDiscount: 0.005,
    eligibleForSubsidy: true,
    isMcmv: true,
    shortNote: 'Juros reduzidos com possibilidade de subsídio proporcional à renda e uso do FGTS.',
  },
  {
    id: 'faixa-3',
    name: 'Faixa 3',
    incomeRangeLabel: 'R$ 5.000,01 a R$ 9.600 / mês',
    propertyCap: 400000,
    baseAnnualRate: 0.0816,
    rateRangeLabel: '8,16% a.a.',
    fgtsDiscount: 0,
    eligibleForSubsidy: false,
    isMcmv: true,
    shortNote: 'Sem subsídio direto, mas com juros abaixo do mercado tradicional. O FGTS pode ser usado na entrada.',
  },
  {
    id: 'faixa-4',
    name: 'Faixa 4 (Classe Média)',
    incomeRangeLabel: 'R$ 9.600,01 a R$ 13.000 / mês',
    propertyCap: 600000,
    baseAnnualRate: 0.1,
    rateRangeLabel: '10,00% a.a.',
    fgtsDiscount: 0,
    eligibleForSubsidy: false,
    isMcmv: true,
    shortNote: 'Faixa ampliada para famílias de classe média com imóveis de até R$ 600 mil.',
  },
];

const SBPE_FALLBACK: McmvBracketInfo = {
  id: 'sbpe',
  name: 'Financiamento Tradicional (SBPE)',
  incomeRangeLabel: 'Acima de R$ 13.000 / mês',
  propertyCap: 1500000,
  baseAnnualRate: 0.1099,
  rateRangeLabel: '~10,99% a.a. (estimativa de mercado, não oficial)',
  fgtsDiscount: 0,
  eligibleForSubsidy: false,
  isMcmv: false,
  shortNote: 'Renda acima do teto do MCMV; simulação estimada em linha habitacional tradicional.',
};

function resolveBracket(totalIncome: number, alreadyOwnsProperty: boolean): McmvBracketInfo {
  if (alreadyOwnsProperty) {
    return {
      ...SBPE_FALLBACK,
      name: 'Linha Tradicional (já possui imóvel)',
      shortNote:
        'Em regra, quem já possui imóvel residencial próprio na mesma região não se enquadra no MCMV subsidiado.',
    };
  }
  if (totalIncome <= 3200) return MCMV_BRACKETS[0];
  if (totalIncome <= 5000) return MCMV_BRACKETS[1];
  if (totalIncome <= 9600) return MCMV_BRACKETS[2];
  if (totalIncome <= 13000) return MCMV_BRACKETS[3];
  return SBPE_FALLBACK;
}

/**
 * Estimativa educativa de subsídio regressivo apenas para Faixas 1 e 2.
 * Na prática, o valor exato depende de renda, município, idade e composição familiar.
 */
function estimateIndicativeSubsidy(totalIncome: number, bracket: McmvBracketInfo): number {
  if (!bracket.eligibleForSubsidy || totalIncome <= 0) return 0;

  if (bracket.id === 'faixa-1') {
    const ratio = Math.min(Math.max((totalIncome - 1500) / (3200 - 1500), 0), 1);
    return Math.round((55000 - ratio * 23000) / 500) * 500;
  }

  if (bracket.id === 'faixa-2') {
    const ratio = Math.min(Math.max((totalIncome - 3200) / (5000 - 3200), 0), 1);
    return Math.round((28000 - ratio * 24000) / 500) * 500;
  }

  return 0;
}

function calcPriceInstallment(principal: number, monthlyRate: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  if (monthlyRate <= 0) return principal / months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (principal * (monthlyRate * factor)) / (factor - 1);
}

function calcSacInstallments(
  principal: number,
  monthlyRate: number,
  months: number
): { first: number; last: number; total: number } {
  if (principal <= 0 || months <= 0) return { first: 0, last: 0, total: 0 };
  const amortization = principal / months;
  const first = amortization + principal * monthlyRate;
  const last = amortization + amortization * monthlyRate;
  // Soma da PA das parcelas SAC
  const total = ((first + last) / 2) * months;
  return { first, last, total };
}

export function simulateMcmv(input: McmvSimulationInput): McmvSimulationResult {
  const totalIncome = Math.max(input.primaryIncome, 0) + Math.max(input.coBuyerIncome, 0);
  const propertyValue = Math.max(input.propertyValue, 50000);
  const termMonths = Math.min(Math.max(input.termMonths, 60), 420);

  const bracket = resolveBracket(totalIncome, input.alreadyOwnsProperty);
  const exceedsPropertyCap = bracket.isMcmv && propertyValue > bracket.propertyCap;

  // Se o imóvel ultrapassa o teto da faixa atual mas cabe em outra faixa MCMV, sinalizamos claramente
  // Juros oficiais por renda (tabela S/SE/CO); fora do MCMV, estimativa de mercado.
  const officialRate = bracket.isMcmv ? officialMcmvRate(totalIncome, input.hasFgts3Years) : null;
  const effectiveAnnualRate = officialRate ?? bracket.baseAnnualRate;
  const monthlyRate = Math.pow(1 + effectiveAnnualRate, 1 / 12) - 1;

  const estimatedSubsidy =
    !exceedsPropertyCap && !input.alreadyOwnsProperty
      ? estimateIndicativeSubsidy(totalIncome, bracket)
      : 0;

  const totalEntryResources =
    Math.max(input.cashDownPayment, 0) + Math.max(input.fgtsBalance, 0) + estimatedSubsidy;

  const financedAmount = Math.max(propertyValue - totalEntryResources, 0);
  const ltvPercent = propertyValue > 0 ? (financedAmount / propertyValue) * 100 : 0;

  // Regra usual de referência: financiamento até 80% do valor do imóvel
  const maxRecommendedFinanced = propertyValue * 0.8;
  const entryShortfall = Math.max(financedAmount - maxRecommendedFinanced, 0);

  // Adicional educativo conservador de seguros/taxa adm (~R$ 38/mês) para não iludir o comprador
  const estimatedAdminAndInsurance = financedAmount > 0 ? 38 + financedAmount * 0.00018 : 0;

  const priceBase = calcPriceInstallment(financedAmount, monthlyRate, termMonths);
  const priceInstallment = priceBase + estimatedAdminAndInsurance;

  const sacData = calcSacInstallments(financedAmount, monthlyRate, termMonths);
  const sacFirstInstallment = sacData.first + estimatedAdminAndInsurance;
  const sacLastInstallment = sacData.last + estimatedAdminAndInsurance;

  const selectedFirstInstallment =
    input.system === 'price' ? priceInstallment : sacFirstInstallment;
  const selectedTotalPaid =
    input.system === 'price'
      ? priceInstallment * termMonths
      : sacData.total + estimatedAdminAndInsurance * termMonths;

  const maxAllowedInstallment = totalIncome * 0.3;
  const incomeCommitmentPercent =
    totalIncome > 0 ? (selectedFirstInstallment / totalIncome) * 100 : 0;
  const monthlyDifferenceToLimit = maxAllowedInstallment - selectedFirstInstallment;

  let commitmentStatus: 'confortavel' | 'atencao' | 'excede' = 'confortavel';
  if (incomeCommitmentPercent > 30) {
    commitmentStatus = 'excede';
  } else if (incomeCommitmentPercent > 25) {
    commitmentStatus = 'atencao';
  }

  // Custos acessórios referenciais (~3,5% para ITBI e cartório — destacando que há descontos legais para 1º imóvel)
  const estimatedClosingCosts = Math.round(propertyValue * 0.035);

  // Motor de sugestões inteligentes acionáveis com 1 clique
  const suggestions: ViabilityAction[] = [];

  if (commitmentStatus === 'excede' && termMonths < 420) {
    const testPrice =
      calcPriceInstallment(financedAmount, monthlyRate, 420) + estimatedAdminAndInsurance;
    const testSac =
      calcSacInstallments(financedAmount, monthlyRate, 420).first + estimatedAdminAndInsurance;
    const testInstallment = input.system === 'price' ? testPrice : testSac;
    const nextPct = totalIncome > 0 ? (testInstallment / totalIncome) * 100 : 0;
    suggestions.push({
      id: 'extend-term',
      label: 'Testar prazo de 420 meses (35 anos)',
      description: `A parcela inicial estimada cai para cerca de R$ ${Math.round(
        testInstallment
      ).toLocaleString('pt-BR')} (${nextPct.toFixed(1)}% da renda).`,
      patch: { termMonths: 420 },
    });
  }

  if (commitmentStatus === 'excede' && input.system === 'sac' && priceInstallment < sacFirstInstallment) {
    const pricePct = totalIncome > 0 ? (priceInstallment / totalIncome) * 100 : 0;
    suggestions.push({
      id: 'switch-price',
      label: 'Simular na Tabela Price',
      description: `Reduz a parcela inicial para ~R$ ${Math.round(priceInstallment).toLocaleString(
        'pt-BR'
      )} (${pricePct.toFixed(1)}% da renda), facilitando o enquadramento no limite de 30%.`,
      patch: { system: 'price' },
    });
  }

  if (commitmentStatus === 'excede' && totalIncome > 0) {
    const neededIncome = Math.ceil((selectedFirstInstallment / 0.28 - totalIncome) / 100) * 100;
    if (neededIncome > 0 && neededIncome <= 10000) {
      suggestions.push({
        id: 'add-cobuyer',
        label: `Simular composição de renda (+R$ ${neededIncome.toLocaleString('pt-BR')})`,
        description:
          'Somar renda com cônjuge ou familiar é permitido no MCMV e traz o comprometimento para cerca de 28%.',
        patch: { coBuyerIncome: input.coBuyerIncome + neededIncome },
      });
    }
  }

  if (entryShortfall > 1000) {
    const roundedNeed = Math.ceil(entryShortfall / 1000) * 1000;
    suggestions.push({
      id: 'adjust-entry',
      label: `Ajustar entrada para completar 20% (+R$ ${roundedNeed.toLocaleString('pt-BR')})`,
      description:
        'A maior parte das linhas financia até 80% do valor do imóvel. Veja como fica o financiamento completando a entrada com recursos próprios ou FGTS.',
      patch: { cashDownPayment: input.cashDownPayment + roundedNeed },
    });
  }

  if (exceedsPropertyCap) {
    suggestions.push({
      id: 'fit-cap',
      label: `Ajustar imóvel para o teto de R$ ${bracket.propertyCap.toLocaleString('pt-BR')}`,
      description: `Permite visualizar o enquadramento dentro do teto referencial da ${bracket.name}.`,
      patch: { propertyValue: bracket.propertyCap },
    });
  }

  return {
    totalIncome,
    bracket,
    effectiveAnnualRate,
    estimatedSubsidy,
    totalEntryResources,
    financedAmount,
    ltvPercent,
    maxRecommendedFinanced,
    entryShortfall,
    priceInstallment,
    sacFirstInstallment,
    sacLastInstallment,
    selectedFirstInstallment,
    selectedTotalPaid,
    incomeCommitmentPercent,
    maxAllowedInstallment,
    monthlyDifferenceToLimit,
    commitmentStatus,
    exceedsPropertyCap,
    blockedByExistingProperty: input.alreadyOwnsProperty,
    estimatedClosingCosts,
    suggestions: suggestions.slice(0, 3),
  };
}
