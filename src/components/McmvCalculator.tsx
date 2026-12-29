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
      'Olá, Novo Solo! Fiz uma simulação educativa do Minha Casa, Minha Vida no site e gostaria de uma orientação personalizada:',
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
      subject: 'Análise de Simulação MCMV — Novo Solo',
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
          accentText: 'text-[#7E4D1C]',
          accentBar: 'bg-[#C3853A]',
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
      className="border border-[#E8DDCD] bg-[#FFFFFF]"
      aria-label="Calculadora educativa Minha Casa, Minha Vida"
    >
      {/* Cabeçalho do Simulador */}
      <div className="flex flex-col gap-4 border-b border-[#E8DDCD] bg-[#3B2614] px-6 py-6 text-[#FCF5EE] sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#EBC79A]">
            <Calculator className="h-4 w-4 text-[#C3853A]" aria-hidden="true" />
            <span>Simulador Educativo de Viabilidade</span>
          </div>
          <h2 className="mt-1.5 font-serif text-2xl font-medium text-[#FFFFFF] sm:text-3xl">
            Diagnóstico de Parcela e Comprometimento de Renda
          </h2>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-10 items-center gap-2 self-start border border-[#FCF5EE]/30 px-4 text-xs font-medium tracking-[0.08em] uppercase text-[#FCF5EE] transition-colors hover:border-[#C3853A] hover:text-[#EBC79A] sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reiniciar</span>
        </button>
      </div>

      {/* Corpo dividido em 2 colunas: Controles (esq) + Diagnóstico ao vivo (dir) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* COLUNA ESQUERDA: Parâmetros do cliente */}
        <div className="space-y-6 border-b border-[#E8DDCD] p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-b-0">
          {/* Renda principal + Composição de renda */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mcmv-income"
                className="text-xs font-semibold tracking-[0.1em] uppercase text-[#3B2614]"
              >
                Renda bruta mensal principal
              </label>
              <span className="font-sans text-base font-semibold text-[#3B2614] tabular-nums">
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
              className="h-1.5 w-full cursor-pointer appearance-none bg-[#E8DDCD] accent-[#8F5A22]"
            />

            <div className="flex items-center justify-between text-[11px] text-[#6B5B4B] tabular-nums">
              <span>R$ 1.500</span>
              <span>R$ 5.000</span>
              <span>R$ 9.600</span>
              <span>R$ 15.000</span>
            </div>

            {/* Composição de renda */}
            <div className="border-t border-[#F4EADC] pt-3">
              <button
                type="button"
                onClick={() => {
                  const next = !showCoBuyer;
                  setShowCoBuyer(next);
                  if (!next) updateField('coBuyerIncome', 0);
                }}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#3B2614] underline decoration-[#C3853A] underline-offset-4 hover:text-[#8F5A22]"
              >
                <Users className="h-3.5 w-3.5 text-[#8F5A22]" />
                <span>
                  {showCoBuyer
                    ? 'Remover composição de renda'
                    : 'Somar renda com cônjuge ou familiar (composição de renda)'}
                </span>
              </button>

              {showCoBuyer && (
                <div className="mt-3 border border-[#E8DDCD] bg-[#FCF5EE] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="mcmv-cobuyer"
                      className="text-xs font-medium text-[#3B2614]"
                    >
                      Renda adicional (2º comprador)
                    </label>
                    <span className="text-sm font-semibold text-[#3B2614] tabular-nums">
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
                    className="h-1.5 w-full cursor-pointer appearance-none bg-[#E8DDCD] accent-[#8F5A22]"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Valor estimado do imóvel */}
          <div className="space-y-3 border-t border-[#F4EADC] pt-5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mcmv-property-value"
                className="text-xs font-semibold tracking-[0.1em] uppercase text-[#3B2614]"
              >
                Valor estimado do imóvel
              </label>
              <span className="font-sans text-base font-semibold text-[#3B2614] tabular-nums">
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
              className="h-1.5 w-full cursor-pointer appearance-none bg-[#E8DDCD] accent-[#8F5A22]"
            />

            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_PROPERTY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => updateField('propertyValue', preset)}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors tabular-nums whitespace-nowrap ${
                    form.propertyValue === preset
                      ? 'bg-[#3B2614] text-[#FFFFFF]'
                      : 'border border-[#E8DDCD] bg-[#FCF5EE] text-[#5A4A3C] hover:text-[#3B2614]'
                  }`}
                >
                  {formatCurrencyBRL(preset)}
                </button>
              ))}
            </div>
          </div>

          {/* Entrada própria + Saldo FGTS */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#F4EADC] pt-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="mcmv-cash"
                className="block text-xs font-semibold tracking-[0.08em] uppercase text-[#3B2614]"
              >
                Entrada (recursos próprios)
              </label>
              <div className="mt-1.5 flex items-center border border-[#E8DDCD] bg-[#FCF5EE]/50 px-3 focus-within:border-[#C3853A] focus-within:bg-[#FFFFFF]">
                <span className="text-xs text-[#6B5B4B]">R$</span>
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
                  className="h-10 w-full bg-transparent px-2 text-sm font-medium text-[#3B2614] tabular-nums focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="mcmv-fgts"
                className="block text-xs font-semibold tracking-[0.08em] uppercase text-[#3B2614]"
              >
                Saldo de FGTS para entrada
              </label>
              <div className="mt-1.5 flex items-center border border-[#E8DDCD] bg-[#FCF5EE]/50 px-3 focus-within:border-[#C3853A] focus-within:bg-[#FFFFFF]">
                <span className="text-xs text-[#6B5B4B]">R$</span>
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
                  className="h-10 w-full bg-transparent px-2 text-sm font-medium text-[#3B2614] tabular-nums focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Prazo + Cidade */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#F4EADC] pt-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="mcmv-term"
                  className="text-xs font-semibold tracking-[0.08em] uppercase text-[#3B2614]"
                >
                  Prazo do financiamento
                </label>
                <span className="text-xs font-semibold text-[#8F5A22] tabular-nums">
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
                className="mt-3 h-1.5 w-full cursor-pointer appearance-none bg-[#E8DDCD] accent-[#8F5A22]"
              />
            </div>

            <div>
              <label
                htmlFor="mcmv-city"
                className="block text-xs font-semibold tracking-[0.08em] uppercase text-[#3B2614]"
              >
                Cidade pretendida
              </label>
              <select
                id="mcmv-city"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                className="mt-1.5 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/50 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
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
          <div className="space-y-2.5 border-t border-[#F4EADC] pt-5">
            <span className="block text-xs font-semibold tracking-[0.08em] uppercase text-[#3B2614]">
              Sistema de amortização
            </span>
            <div className="grid grid-cols-2 border border-[#E8DDCD] bg-[#FCF5EE] p-1">
              {(['price', 'sac'] as AmortizationSystem[]).map((sys) => (
                <button
                  key={sys}
                  type="button"
                  onClick={() => updateField('system', sys)}
                  className={`py-2.5 text-xs font-semibold tracking-[0.08em] uppercase transition-colors ${
                    form.system === sys
                      ? 'bg-[#3B2614] text-[#FFFFFF]'
                      : 'text-[#5A4A3C] hover:text-[#3B2614]'
                  }`}
                >
                  {sys === 'price' ? 'Tabela Price (parcela menor)' : 'Tabela SAC (decrescente)'}
                </button>
              ))}
            </div>
          </div>

          {/* Critérios de enquadramento (Conformidade) */}
          <div className="space-y-3 border-t border-[#F4EADC] pt-5">
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#5A4A3C]">
              <input
                type="checkbox"
                checked={form.hasFgts3Years}
                onChange={(e) => updateField('hasFgts3Years', e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#8F5A22]"
              />
              <span>
                Tenho pelo menos <strong className="text-[#3B2614]">3 anos de trabalho sob regime FGTS</strong>{' '}
                (mesmo não consecutivos) — pode conceder desconto na taxa de juros.
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#5A4A3C]">
              <input
                type="checkbox"
                checked={form.alreadyOwnsProperty}
                onChange={(e) => updateField('alreadyOwnsProperty', e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#8F5A22]"
              />
              <span>
                Já possuo <strong className="text-[#3B2614]">imóvel residencial próprio</strong>{' '}
                registrado em meu nome.
              </span>
            </label>
          </div>
        </div>

        {/* COLUNA DIREITA: Diagnóstico inteligente em tempo real */}
        <div className="flex flex-col justify-between bg-[#FCF5EE]/55 p-6 sm:p-8 lg:col-span-6">
          <div className="space-y-6">
            {/* Resumo da Faixa e Enquadramento */}
            <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#6B5B4B]">
                <span className="font-semibold tracking-[0.12em] uppercase text-[#8F5A22]">
                  Enquadramento estimado
                </span>
                <span className="tabular-nums">
                  Taxa referencial ~{(result.effectiveAnnualRate * 100).toFixed(2)}% a.a.
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-3xl font-medium text-[#3B2614]">
                  {result.bracket.name}
                </h3>
                <span className="text-xs font-medium text-[#5A4A3C] tabular-nums">
                  Renda total: {formatCurrencyBRL(result.totalIncome)}/mês
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#5A4A3C]">
                {result.bracket.shortNote}
              </p>

              {(result.exceedsPropertyCap || result.blockedByExistingProperty) && (
                <div className="mt-3 flex items-start gap-2 border-t border-[#F4EADC] pt-3 text-xs text-[#8B2E2E]">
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
            <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-5 space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#6B5B4B]">
                    Parcela inicial estimada ({form.system.toUpperCase()})
                  </p>
                  <p className="mt-1 font-sans text-3xl font-semibold tracking-tight text-[#3B2614] tabular-nums">
                    {formatCurrencyBRL(result.selectedFirstInstallment)}
                    <span className="text-sm font-normal text-[#6B5B4B]"> / mês</span>
                  </p>
                </div>

                <div className="text-left sm:text-right tabular-nums">
                  <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#6B5B4B]">
                    Comprometimento
                  </p>
                  <p className={`text-2xl font-semibold ${statusMeta.accentText}`}>
                    {result.incomeCommitmentPercent.toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Barra arquitetônica com marcador explícito dos 30% */}
              <div className="pt-1">
                <div className="relative h-3 w-full bg-[#F4EADC]">
                  <div
                    className={`h-full transition-all duration-300 ${statusMeta.accentBar}`}
                    style={{ width: `${barPercent}%` }}
                  />
                  {/* Linha vertical do limite de 30% */}
                  <div
                    className="absolute top-[-4px] bottom-[-4px] w-[2px] bg-[#3B2614]"
                    style={{ left: `${limitMarkerPercent}%` }}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#6B5B4B] tabular-nums">
                  <span>0%</span>
                  <span className="font-semibold text-[#3B2614]">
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
              <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-4">
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#6B5B4B]">
                  Valor financiado
                </p>
                <p className="mt-1 text-base font-semibold text-[#3B2614]">
                  {formatCurrencyBRL(result.financedAmount)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6B5B4B]">
                  {result.ltvPercent.toFixed(0)}% do imóvel
                </p>
              </div>

              <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-4">
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#6B5B4B]">
                  Subsídio indicativo
                </p>
                <p className="mt-1 text-base font-semibold text-[#8F5A22]">
                  {result.estimatedSubsidy > 0
                    ? formatCurrencyBRL(result.estimatedSubsidy)
                    : 'Não se aplica'}
                </p>
                <p className="mt-0.5 text-[11px] text-[#6B5B4B]">
                  {result.estimatedSubsidy > 0 ? 'Estimativa Faixa 1/2' : 'Condição da faixa'}
                </p>
              </div>

              <div className="col-span-2 border border-[#E8DDCD] bg-[#FFFFFF] p-4 sm:col-span-1">
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#6B5B4B]">
                  Price vs. SAC (1ª)
                </p>
                <p className="mt-1 text-xs font-medium text-[#3B2614]">
                  Price: {formatCurrencyBRL(result.priceInstallment)}
                </p>
                <p className="mt-0.5 text-xs text-[#5A4A3C]">
                  SAC: {formatCurrencyBRL(result.sacFirstInstallment)} →{' '}
                  {formatCurrencyBRL(result.sacLastInstallment)}
                </p>
              </div>
            </div>

            {/* Nota transparente sobre custos de documentação */}
            <p className="text-xs leading-relaxed text-[#6B5B4B] tabular-nums">
              <strong className="text-[#3B2614]">Planejamento completo:</strong> além da entrada e
              FGTS, reserve uma estimativa para despesas de documentação (ITBI e cartório — ordem
              referencial de ~{formatCurrencyBRL(result.estimatedClosingCosts)}, podendo haver
              descontos legais para aquisição do primeiro imóvel financiado pelo SFH).
            </p>

            {/* Caminhos inteligentes de viabilidade (1 clique!) */}
            {result.suggestions.length > 0 && (
              <div className="border border-[#C3853A]/60 bg-[#FFFFFF] p-5 space-y-3">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#8F5A22]">
                  Caminhos sugeridos para viabilizar sua parcela
                </p>
                <div className="space-y-2.5">
                  {result.suggestions.map((sug) => (
                    <div
                      key={sug.id}
                      className="flex flex-col gap-2 border-t border-[#F4EADC] pt-3 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <p className="text-xs leading-relaxed text-[#5A4A3C]">{sug.description}</p>
                      <button
                        type="button"
                        onClick={() => handleApplySuggestion(sug.patch)}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 border border-[#3B2614] px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#3B2614] transition-colors hover:bg-[#3B2614] hover:text-[#FFFFFF] whitespace-nowrap self-start sm:self-center"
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
          <div className="mt-6 space-y-4 border-t border-[#E8DDCD] pt-6">
            <button
              type="button"
              onClick={handleSendSimulationWhatsApp}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#3B2614] px-6 py-3 text-xs font-semibold tracking-[0.1em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626]"
            >
              <MessageCircle className="h-4 w-4 text-[#EBC79A]" />
              <span>Enviar simulação para orientação na Novo Solo</span>
            </button>

            <p className="text-[11px] leading-relaxed text-[#6B5B4B]">
              <strong className="text-[#5A4A3C]">Aviso de conformidade:</strong> esta ferramenta
              apresenta cálculos educativos baseados em parâmetros referenciais do programa Minha
              Casa, Minha Vida. Não constitui proposta vinculante, oferta de crédito nem promessa de
              aprovação bancária. Taxas reais (CET), seguros obrigatórios (MIP/DFI), subsídio e
              enquadramento municipal são validados exclusivamente na análise oficial da Caixa
              Econômica Federal ou instituição financeira habilitada. Faixas de renda e tetos conforme
              as regras vigentes desde 22/04/2026; taxas de juros conforme a tabela oficial do
              Ministério das Cidades atualizada em 28/10/2026 (Sul, Sudeste e Centro-Oeste).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
