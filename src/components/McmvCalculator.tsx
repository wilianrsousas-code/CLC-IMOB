import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Info,
  MessageCircle,
  RotateCcw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { formatCurrencyBRL } from '../config/siteConfig';
import { useWhatsApp } from '../context/WhatsAppContext';
import { ALL_CITIES } from '../data/regions';
import {
  AmortizationSystem,
  McmvSimulationInput,
  simulateMcmv,
} from '../services/mcmvCalculator';

const INITIAL_STATE: McmvSimulationInput = {
  primaryIncome: 4200,
  coBuyerIncome: 0,
  propertyValue: 260000,
  cashDownPayment: 20000,
  fgtsBalance: 18000,
  termMonths: 360,
  system: 'price',
  hasFgts3Years: true,
  alreadyOwnsProperty: false,
  city: 'Caieiras',
};

const QUICK_PROPERTY_PRESETS = [220000, 260000, 340000, 460000];

export function McmvCalculator() {
  const { openWhatsApp } = useWhatsApp();
  const [form, setForm] = useState<McmvSimulationInput>(INITIAL_STATE);
  const [showCoBuyer, setShowCoBuyer] = useState(false);

  const result = useMemo(() => simulateMcmv(form), [form]);

  const updateField = <K extends keyof McmvSimulationInput>(
    key: K,
    value: McmvSimulationInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplySuggestion = (patch: Partial<McmvSimulationInput>) => {
    if (patch.coBuyerIncome && patch.coBuyerIncome > 0) {
      setShowCoBuyer(true);
    }
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    setForm(INITIAL_STATE);
    setShowCoBuyer(false);
  };

  const handleSendSimulationWhatsApp = () => {
    const lines = [
      'Olá, CLC Imobiliária! Fiz uma simulação educativa do Minha Casa, Minha Vida no site e gostaria de uma orientação personalizada:',
      `• Cidade de interesse: ${form.city}`,
      `• Renda familiar estimada: ${formatCurrencyBRL(result.totalIncome)}/mês`,
      `• Enquadramento indicativo: ${result.bracket.name}`,
      `• Valor estimado do imóvel: ${formatCurrencyBRL(form.propertyValue)}`,
      `• Entrada própria + FGTS: ${formatCurrencyBRL(form.cashDownPayment + form.fgtsBalance)}`,
      ...(result.estimatedSubsidy > 0
        ? [`• Subsídio indicativo (sujeito à Caixa): ${formatCurrencyBRL(result.estimatedSubsidy)}`]
        : []),
      `• Prazo simulado: ${form.termMonths} meses (${(form.termMonths / 12).toFixed(0)} anos)`,
      `• Sistema escolhido: Tabela ${form.system.toUpperCase()}`,
      `• Parcela inicial estimada: ${formatCurrencyBRL(result.selectedFirstInstallment)}/mês (${result.incomeCommitmentPercent.toFixed(1)}% da renda)`,
    ];

    openWhatsApp({
      subject: 'Análise de Simulação MCMV — CLC Imobiliária',
      message: lines.join('\n'),
    });
  };

  // Posição do marcador na barra de comprometimento (escala visual 0% a 45%)
  const barPercent = Math.min(Math.max((result.incomeCommitmentPercent / 45) * 100, 0), 100);
  const limitMarkerPercent = (30 / 45) * 100;

  const statusMeta =
    result.commitmentStatus === 'confortavel'
      ? {
          label: 'Dentro da zona confortável (até 25% da renda)',
          accentText: 'text-[#2D5A3D]',
          accentBar: 'bg-[#2D5A3D]',
          Icon: CheckCircle2,
        }
      : result.commitmentStatus === 'atencao'
      ? {
          label: 'Aprovável no limite (entre 25% e 30% da renda)',
          accentText: 'text-[#9A701E]',
          accentBar: 'bg-[#C9A03B]',
          Icon: Info,
        }
      : {
          label: 'Acima do limite usual de 30% da renda',
          accentText: 'text-[#8B2E2E]',
          accentBar: 'bg-[#8B2E2E]',
          Icon: AlertTriangle,
        };

  const StatusIcon = statusMeta.Icon;

  return (
    <div
      id="simulador-mcmv"
      className="border border-[#E6DFD3] bg-[#FFFFFF]"
      aria-label="Calculadora educativa Minha Casa, Minha Vida"
    >
      {/* Cabeçalho do Simulador */}
      <div className="flex flex-col gap-4 border-b border-[#E6DFD3] bg-[#222222] px-6 py-6 text-[#FAF6EF] sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#E5CCA0]">
            <Calculator className="h-4 w-4 text-[#C9A03B]" aria-hidden="true" />
            <span>Simulador Educativo de Viabilidade</span>
          </div>
          <h2 className="mt-1.5 font-serif text-2xl font-medium text-[#FFFFFF] sm:text-3xl">
            Diagnóstico de Parcela e Comprometimento de Renda
          </h2>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-10 items-center gap-2 self-start border border-[#FAF6EF]/30 px-4 text-xs font-medium tracking-[0.08em] uppercase text-[#FAF6EF] transition-colors hover:border-[#C9A03B] hover:text-[#E5CCA0] sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reiniciar</span>
        </button>
      </div>

      {/* Corpo dividido em 2 colunas: Controles (esq) + Diagnóstico ao vivo (dir) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* COLUNA ESQUERDA: Parâmetros do cliente */}
        <div className="space-y-6 border-b border-[#E6DFD3] p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-b-0">
          {/* Renda principal + Composição de renda */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mcmv-income"
                className="text-xs font-semibold tracking-[0.1em] uppercase text-[#222222]"
              >
                Renda bruta mensal principal
              </label>
              <span className="font-sans text-base font-semibold text-[#222222] tabular-nums">
                {formatCurrencyBRL(form.primaryIncome)}
              </span>
            </div>

            <input
              id="mcmv-income"
              type="range"
              min={1500}
              max={15000}
              step={100}
              value={form.primaryIncome}
              onChange={(e) => updateField('primaryIncome', Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none bg-[#E6DFD3] accent-[#C9A03B]"
            />

            <div className="flex items-center justify-between text-[11px] text-[#6E675F] tabular-nums">
              <span>R$ 1.500</span>
              <span>R$ 5.000</span>
              <span>R$ 9.600</span>
              <span>R$ 15.000</span>
            </div>

            {/* Composição de renda */}
            <div className="border-t border-[#F2ECE1] pt-3">
              <button
                type="button"
                onClick={() => {
                  const next = !showCoBuyer;
                  setShowCoBuyer(next);
                  if (!next) updateField('coBuyerIncome', 0);
                }}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#222222] underline decoration-[#C9A03B] underline-offset-4 hover:text-[#A6822A]"
              >
                <Users className="h-3.5 w-3.5 text-[#C9A03B]" />
                <span>
                  {showCoBuyer
                    ? 'Remover composição de renda'
                    : 'Somar renda com cônjuge ou familiar (composição de renda)'}
                </span>
              </button>

              {showCoBuyer && (
                <div className="mt-3 border border-[#E6DFD3] bg-[#FAF6EF] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="mcmv-cobuyer"
                      className="text-xs font-medium text-[#222222]"
                    >
                      Renda adicional (2º comprador)
                    </label>
                    <span className="text-sm font-semibold text-[#222222] tabular-nums">
                      + {formatCurrencyBRL(form.coBuyerIncome)}
                    </span>
                  </div>
                  <input
                    id="mcmv-cobuyer"
                    type="range"
                    min={0}
                    max={10000}
                    step={100}
                    value={form.coBuyerIncome}
                    onChange={(e) => updateField('coBuyerIncome', Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none bg-[#E6DFD3] accent-[#C9A03B]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Valor estimado do imóvel */}
          <div className="space-y-3 border-t border-[#F2ECE1] pt-5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mcmv-property-value"
                className="text-xs font-semibold tracking-[0.1em] uppercase text-[#222222]"
              >
                Valor estimado do imóvel
              </label>
              <span className="font-sans text-base font-semibold text-[#222222] tabular-nums">
                {formatCurrencyBRL(form.propertyValue)}
              </span>
            </div>

            <input
              id="mcmv-property-value"
              type="range"
              min={150000}
              max={600000}
              step={5000}
              value={form.propertyValue}
              onChange={(e) => updateField('propertyValue', Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none bg-[#E6DFD3] accent-[#C9A03B]"
            />

            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_PROPERTY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => updateField('propertyValue', preset)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors tabular-nums whitespace-nowrap ${
                    form.propertyValue === preset
                      ? 'bg-[#222222] text-[#FFFFFF]'
                      : 'border border-[#E6DFD3] bg-[#FAF6EF] text-[#4A4844] hover:text-[#222222]'
                  }`}
                >
                  {formatCurrencyBRL(preset)}
                </button>
              ))}
            </div>
          </div>

          {/* Entrada própria + Saldo FGTS */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#F2ECE1] pt-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="mcmv-cash"
                className="block text-xs font-semibold tracking-[0.08em] uppercase text-[#222222]"
              >
                Entrada (recursos próprios)
              </label>
              <div className="mt-1.5 flex items-center border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 focus-within:border-[#C9A03B] focus-within:bg-[#FFFFFF]">
                <span className="text-xs text-[#6E675F]">R$</span>
                <input
                  id="mcmv-cash"
                  type="number"
                  min={0}
                  max={form.propertyValue}
                  step={1000}
                  value={form.cashDownPayment}
                  onChange={(e) =>
                    updateField('cashDownPayment', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="h-10 w-full bg-transparent px-2 text-sm font-medium text-[#222222] tabular-nums focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="mcmv-fgts"
                className="block text-xs font-semibold tracking-[0.08em] uppercase text-[#222222]"
              >
                Saldo de FGTS para entrada
              </label>
              <div className="mt-1.5 flex items-center border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 focus-within:border-[#C9A03B] focus-within:bg-[#FFFFFF]">
                <span className="text-xs text-[#6E675F]">R$</span>
                <input
                  id="mcmv-fgts"
                  type="number"
                  min={0}
                  max={form.propertyValue}
                  step={1000}
                  value={form.fgtsBalance}
                  onChange={(e) =>
                    updateField('fgtsBalance', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="h-10 w-full bg-transparent px-2 text-sm font-medium text-[#222222] tabular-nums focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Prazo + Cidade */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#F2ECE1] pt-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="mcmv-term"
                  className="text-xs font-semibold tracking-[0.08em] uppercase text-[#222222]"
                >
                  Prazo do financiamento
                </label>
                <span className="text-xs font-semibold text-[#A6822A] tabular-nums">
                  {form.termMonths} meses ({Math.round(form.termMonths / 12)} anos)
                </span>
              </div>
              <input
                id="mcmv-term"
                type="range"
                min={120}
                max={420}
                step={12}
                value={form.termMonths}
                onChange={(e) => updateField('termMonths', Number(e.target.value))}
                className="mt-3 h-1.5 w-full cursor-pointer appearance-none bg-[#E6DFD3] accent-[#C9A03B]"
              />
            </div>

            <div>
              <label
                htmlFor="mcmv-city"
                className="block text-xs font-semibold tracking-[0.08em] uppercase text-[#222222]"
              >
                Cidade pretendida
              </label>
              <select
                id="mcmv-city"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                className="mt-1.5 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              >
                {ALL_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c} — SP
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sistema de Amortização (Price vs SAC) */}
          <div className="space-y-2.5 border-t border-[#F2ECE1] pt-5">
            <span className="block text-xs font-semibold tracking-[0.08em] uppercase text-[#222222]">
              Sistema de amortização
            </span>
            <div className="grid grid-cols-2 border border-[#E6DFD3] bg-[#FAF6EF] p-1">
              {(['price', 'sac'] as AmortizationSystem[]).map((sys) => (
                <button
                  key={sys}
                  type="button"
                  onClick={() => updateField('system', sys)}
                  className={`py-2.5 text-xs font-semibold tracking-[0.08em] uppercase transition-colors ${
                    form.system === sys
                      ? 'bg-[#222222] text-[#FFFFFF]'
                      : 'text-[#4A4844] hover:text-[#222222]'
                  }`}
                >
                  {sys === 'price' ? 'Tabela Price (parcela menor)' : 'Tabela SAC (decrescente)'}
                </button>
              ))}
            </div>
          </div>

          {/* Critérios de enquadramento (Conformidade) */}
          <div className="space-y-3 border-t border-[#F2ECE1] pt-5">
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4A4844]">
              <input
                type="checkbox"
                checked={form.hasFgts3Years}
                onChange={(e) => updateField('hasFgts3Years', e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#C9A03B]"
              />
              <span>
                Tenho pelo menos <strong className="text-[#222222]">3 anos de trabalho sob regime FGTS</strong>{' '}
                (mesmo não consecutivos) — pode conceder desconto na taxa de juros.
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4A4844]">
              <input
                type="checkbox"
                checked={form.alreadyOwnsProperty}
                onChange={(e) => updateField('alreadyOwnsProperty', e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#C9A03B]"
              />
              <span>
                Já possuo <strong className="text-[#222222]">imóvel residencial próprio</strong>{' '}
                registrado em meu nome.
              </span>
            </label>
          </div>
        </div>

        {/* COLUNA DIREITA: Diagnóstico inteligente em tempo real */}
        <div className="flex flex-col justify-between bg-[#FAF6EF]/55 p-6 sm:p-8 lg:col-span-6">
          <div className="space-y-6">
            {/* Resumo da Faixa e Enquadramento */}
            <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#6E675F]">
                <span className="font-semibold tracking-[0.12em] uppercase text-[#A6822A]">
                  Enquadramento estimado
                </span>
                <span className="tabular-nums">
                  Taxa referencial ~{(result.effectiveAnnualRate * 100).toFixed(2)}% a.a.
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-3xl font-medium text-[#222222]">
                  {result.bracket.name}
                </h3>
                <span className="text-xs font-medium text-[#4A4844] tabular-nums">
                  Renda total: {formatCurrencyBRL(result.totalIncome)}/mês
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#4A4844]">
                {result.bracket.shortNote}
              </p>

              {(result.exceedsPropertyCap || result.blockedByExistingProperty) && (
                <div className="mt-3 flex items-start gap-2 border-t border-[#F2ECE1] pt-3 text-xs text-[#8B2E2E]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {result.blockedByExistingProperty
                      ? 'Possuir outro imóvel residencial em geral impede o acesso aos subsídios do MCMV. A simulação foi ajustada para linha habitacional tradicional.'
                      : `O valor informado (${formatCurrencyBRL(
                          form.propertyValue
                        )}) está acima do teto referencial desta faixa (${formatCurrencyBRL(
                          result.bracket.propertyCap
                        )}).`}
                  </span>
                </div>
              )}
            </div>

            {/* Medidor Visual de Comprometimento de Renda (30%) */}
            <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-5 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#6E675F]">
                    Parcela inicial estimada ({form.system.toUpperCase()})
                  </p>
                  <p className="mt-1 font-sans text-3xl font-semibold tracking-tight text-[#222222] tabular-nums">
                    {formatCurrencyBRL(result.selectedFirstInstallment)}
                    <span className="text-sm font-normal text-[#6E675F]"> / mês</span>
                  </p>
                </div>

                <div className="text-left sm:text-right tabular-nums">
                  <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#6E675F]">
                    Comprometimento
                  </p>
                  <p className={`text-2xl font-semibold ${statusMeta.accentText}`}>
                    {result.incomeCommitmentPercent.toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Barra arquitetônica com marcador explícito dos 30% */}
              <div className="pt-1">
                <div className="relative h-3 w-full bg-[#F2ECE1]">
                  <div
                    className={`h-full transition-all duration-300 ${statusMeta.accentBar}`}
                    style={{ width: `${barPercent}%` }}
                  />
                  {/* Linha vertical do limite de 30% */}
                  <div
                    className="absolute top-[-4px] bottom-[-4px] w-[2px] bg-[#222222]"
                    style={{ left: `${limitMarkerPercent}%` }}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#6E675F] tabular-nums">
                  <span>0%</span>
                  <span className="font-semibold text-[#222222]">
                    Limite usual: 30% ({formatCurrencyBRL(result.maxAllowedInstallment)})
                  </span>
                  <span>45%+</span>
                </div>
              </div>

              <div className={`flex items-start gap-2 text-xs font-medium ${statusMeta.accentText}`}>
                <StatusIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {statusMeta.label}.{' '}
                  {result.monthlyDifferenceToLimit >= 0
                    ? `Folga estimada de ${formatCurrencyBRL(
                        result.monthlyDifferenceToLimit
                      )}/mês dentro da margem de 30%.`
                    : `Ultrapassa em ${formatCurrencyBRL(
                        Math.abs(result.monthlyDifferenceToLimit)
                      )}/mês o teto usual de 30%.`}
                </span>
              </div>
            </div>

            {/* Composição financeira + Comparativo Price vs SAC */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 tabular-nums">
              <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-4">
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#6E675F]">
                  Valor financiado
                </p>
                <p className="mt-1 text-base font-semibold text-[#222222]">
                  {formatCurrencyBRL(result.financedAmount)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6E675F]">
                  {result.ltvPercent.toFixed(0)}% do imóvel
                </p>
              </div>

              <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-4">
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#6E675F]">
                  Subsídio indicativo
                </p>
                <p className="mt-1 text-base font-semibold text-[#A6822A]">
                  {result.estimatedSubsidy > 0
                    ? formatCurrencyBRL(result.estimatedSubsidy)
                    : 'Não se aplica'}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6E675F]">
                  {result.estimatedSubsidy > 0 ? 'Estimativa Faixa 1/2' : 'Condição da faixa'}
                </p>
              </div>

              <div className="col-span-2 border border-[#E6DFD3] bg-[#FFFFFF] p-4 sm:col-span-1">
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#6E675F]">
                  Price vs. SAC (1ª)
                </p>
                <p className="mt-1 text-xs font-medium text-[#222222]">
                  Price: {formatCurrencyBRL(result.priceInstallment)}
                </p>
                <p className="mt-0.5 text-xs text-[#4A4844]">
                  SAC: {formatCurrencyBRL(result.sacFirstInstallment)} →{' '}
                  {formatCurrencyBRL(result.sacLastInstallment)}
                </p>
              </div>
            </div>

            {/* Nota transparente sobre custos de documentação */}
            <p className="text-xs leading-relaxed text-[#6E675F] tabular-nums">
              <strong className="text-[#222222]">Planejamento completo:</strong> além da entrada e
              FGTS, reserve uma estimativa para despesas de documentação (ITBI e cartório — ordem
              referencial de ~{formatCurrencyBRL(result.estimatedClosingCosts)}, podendo haver
              descontos legais para aquisição do primeiro imóvel financiado pelo SFH).
            </p>

            {/* Caminhos inteligentes de viabilidade (1 clique!) */}
            {result.suggestions.length > 0 && (
              <div className="border border-[#C9A03B]/60 bg-[#FFFFFF] p-5 space-y-3">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#A6822A]">
                  Caminhos sugeridos para viabilizar sua parcela
                </p>
                <div className="space-y-2.5">
                  {result.suggestions.map((sug) => (
                    <div
                      key={sug.id}
                      className="flex flex-col gap-2 border-t border-[#F2ECE1] pt-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <p className="text-xs leading-relaxed text-[#4A4844]">{sug.description}</p>
                      <button
                        type="button"
                        onClick={() => handleApplySuggestion(sug.patch)}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 border border-[#222222] px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#222222] transition-colors hover:bg-[#222222] hover:text-[#FFFFFF] whitespace-nowrap self-start sm:self-center"
                      >
                        <span>{sug.label}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* CTA de atendimento humano + Aviso de conformidade obrigatório */}
          <div className="mt-6 space-y-4 border-t border-[#E6DFD3] pt-6">
            <button
              type="button"
              onClick={handleSendSimulationWhatsApp}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#222222] px-6 py-3 text-xs font-semibold tracking-[0.1em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#3A3835]"
            >
              <MessageCircle className="h-4 w-4 text-[#E5CCA0]" />
              <span>Enviar simulação para orientação na CLC</span>
            </button>

            <p className="text-[11px] leading-relaxed text-[#6E675F]">
              <strong className="text-[#4A4844]">Aviso de conformidade:</strong> esta ferramenta
              apresenta cálculos educativos baseados em parâmetros referenciais do programa Minha
              Casa, Minha Vida. Não constitui proposta vinculante, oferta de crédito nem promessa de
              aprovação bancária. Taxas reais (CET), seguros obrigatórios (MIP/DFI), subsídio e
              enquadramento municipal são validados exclusivamente na análise oficial da Caixa
              Econômica Federal ou instituição financeira habilitada. Faixas de renda e tetos conforme
              as regras do programa vigentes desde 22/04/2026; taxas de juros são apenas referência.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
