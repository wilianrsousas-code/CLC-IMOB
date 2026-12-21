import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Info,
  MessageCircle,
} from 'lucide-react';
import { formatCurrencyBRL } from '../config/siteConfig';
import { AppLink } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { AmortizationSystem, simulateMcmv } from '../services/mcmvCalculator';
import { PropertyListing } from '../types/property';

interface PropertyFinancingWidgetProps {
  property: PropertyListing;
}

export function PropertyFinancingWidget({ property }: PropertyFinancingWidgetProps) {
  const { openWhatsApp } = useWhatsApp();
  const propertyPrice = property.price ?? 0;

  // Inicializa entrada em ~20% do valor do imóvel como referência realista
  const defaultEntry = Math.round((propertyPrice * 0.2) / 1000) * 1000;
  const defaultIncome = Math.min(Math.max(Math.round((propertyPrice / 55) / 100) * 100, 3500), 15000);

  const [monthlyIncome, setMonthlyIncome] = useState<number>(defaultIncome);
  const [downPaymentAndFgts, setDownPaymentAndFgts] = useState<number>(defaultEntry);
  const [termMonths, setTermMonths] = useState<number>(360);
  const [system, setSystem] = useState<AmortizationSystem>('price');

  const simulation = useMemo(
    () =>
      simulateMcmv({
        primaryIncome: monthlyIncome,
        coBuyerIncome: 0,
        propertyValue: propertyPrice,
        cashDownPayment: downPaymentAndFgts,
        fgtsBalance: 0,
        termMonths,
        system,
        hasFgts3Years: true,
        alreadyOwnsProperty: false,
        city: property.city,
      }),
    [monthlyIncome, downPaymentAndFgts, propertyPrice, termMonths, system, property.city]
  );

  if (!propertyPrice || property.purpose === 'locacao') {
    return null;
  }

  const barPercent = Math.min(Math.max((simulation.incomeCommitmentPercent / 45) * 100, 0), 100);
  const limitMarkerPercent = (30 / 45) * 100;

  const statusConfig =
    simulation.commitmentStatus === 'confortavel'
      ? {
          text: 'text-[#2D5A3D]',
          bar: 'bg-[#2D5A3D]',
          label: 'Parcela dentro da faixa confortável (até 25% da renda)',
          Icon: CheckCircle2,
        }
      : simulation.commitmentStatus === 'atencao'
      ? {
          text: 'text-[#9A701E]',
          bar: 'bg-[#C9A03B]',
          label: 'Dentro do limite usual de 30% da renda',
          Icon: Info,
        }
      : {
          text: 'text-[#8B2E2E]',
          bar: 'bg-[#8B2E2E]',
          label: 'Acima do limite usual de 30% — considere maior entrada ou composição de renda',
          Icon: AlertTriangle,
        };

  const StatusIcon = statusConfig.Icon;

  const handleSendSimulation = () => {
    openWhatsApp({
      subject: `Simulação para ${property.referenceCode}`,
      referenceCode: property.referenceCode,
      message: [
        `Olá, CLC Imobiliária! Simulei o financiamento do imóvel "${property.title}" (${property.neighborhood}, ${property.city}) — Ref. ${property.referenceCode}:`,
        `• Valor do imóvel: ${formatCurrencyBRL(propertyPrice)}`,
        `• Renda familiar estimada: ${formatCurrencyBRL(monthlyIncome)}/mês`,
        `• Entrada + FGTS informados: ${formatCurrencyBRL(downPaymentAndFgts)}`,
        `• Prazo: ${termMonths} meses | Tabela ${system.toUpperCase()}`,
        `• Enquadramento educativo: ${simulation.bracket.name}`,
        `• Parcela inicial estimada: ${formatCurrencyBRL(simulation.selectedFirstInstallment)}/mês (${simulation.incomeCommitmentPercent.toFixed(1)}% da renda)`,
        `Gostaria de verificar condições reais para este imóvel.`,
      ].join('\n'),
    });
  };

  return (
    <section
      aria-label="Simulador de financiamento deste imóvel"
      className="border border-[#E6DFD3] bg-[#FFFFFF] p-6 sm:p-8"
    >
      <div className="flex flex-col gap-3 border-b border-[#F2ECE1] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#A6822A]">
            <Calculator className="h-4 w-4 text-[#C9A03B]" aria-hidden="true" />
            <span>Planejamento financeiro do imóvel</span>
          </div>
          <h2 className="mt-1.5 font-serif text-2xl font-medium text-[#222222] sm:text-3xl">
            Simule a parcela para este imóvel
          </h2>
        </div>

        <AppLink
          to="/minha-casa-minha-vida"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#222222] underline decoration-[#C9A03B] underline-offset-4 hover:text-[#A6822A] whitespace-nowrap"
        >
          <span>Guia completo MCMV</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </AppLink>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
        {/* Controles */}
        <div className="space-y-5 md:col-span-6">
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="prop-sim-income" className="font-semibold uppercase tracking-[0.08em] text-[#222222]">
                Renda familiar bruta mensal
              </label>
              <span className="font-semibold text-[#222222] tabular-nums">
                {formatCurrencyBRL(monthlyIncome)}
              </span>
            </div>
            <input
              id="prop-sim-income"
              type="range"
              min={2000}
              max={25000}
              step={250}
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(Number(e.target.value))}
              className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none bg-[#E6DFD3] accent-[#C9A03B]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="prop-sim-entry" className="font-semibold uppercase tracking-[0.08em] text-[#222222]">
                Entrada + FGTS disponíveis
              </label>
              <span className="font-semibold text-[#222222] tabular-nums">
                {formatCurrencyBRL(downPaymentAndFgts)} (
                {Math.round((downPaymentAndFgts / propertyPrice) * 100)}%)
              </span>
            </div>
            <input
              id="prop-sim-entry"
              type="range"
              min={0}
              max={Math.round(propertyPrice * 0.7)}
              step={5000}
              value={downPaymentAndFgts}
              onChange={(e) => setDownPaymentAndFgts(Number(e.target.value))}
              className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none bg-[#E6DFD3] accent-[#C9A03B]"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="prop-sim-term" className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#222222]">
                Prazo
              </label>
              <select
                id="prop-sim-term"
                value={termMonths}
                onChange={(e) => setTermMonths(Number(e.target.value))}
                className="mt-1.5 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-xs font-medium text-[#222222] focus:border-[#C9A03B]"
              >
                <option value={180}>180 meses (15 anos)</option>
                <option value={240}>240 meses (20 anos)</option>
                <option value={300}>300 meses (25 anos)</option>
                <option value={360}>360 meses (30 anos)</option>
                <option value={420}>420 meses (35 anos)</option>
              </select>
            </div>

            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#222222]">
                Sistema
              </span>
              <div className="mt-1.5 grid grid-cols-2 border border-[#E6DFD3] bg-[#FAF6EF] p-0.5">
                {(['price', 'sac'] as AmortizationSystem[]).map((sys) => (
                  <button
                    key={sys}
                    type="button"
                    onClick={() => setSystem(sys)}
                    className={`h-9 text-[11px] font-semibold uppercase transition-colors ${
                      system === sys
                        ? 'bg-[#222222] text-[#FFFFFF]'
                        : 'text-[#4A4844] hover:text-[#222222]'
                    }`}
                  >
                    {sys}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Resultado resumido + Medidor 30% */}
        <div className="flex flex-col justify-between border border-[#E6DFD3] bg-[#FAF6EF] p-5 md:col-span-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A6822A]">
                {simulation.bracket.name}
              </p>
              <p className="mt-1 font-sans text-2xl font-semibold text-[#222222] tabular-nums">
                {formatCurrencyBRL(simulation.selectedFirstInstallment)}
                <span className="text-xs font-normal text-[#6E675F]"> / mês</span>
              </p>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-[11px] uppercase tracking-[0.08em] text-[#6E675F]">
                Comprometimento
              </p>
              <p className={`text-xl font-semibold ${statusConfig.text}`}>
                {simulation.incomeCommitmentPercent.toFixed(1)}%
              </p>
            </div>
          </div>

          <div>
            <div className="relative h-2.5 w-full bg-[#E6DFD3]">
              <div
                className={`h-full transition-all duration-300 ${statusConfig.bar}`}
                style={{ width: `${barPercent}%` }}
              />
              <div
                className="absolute top-[-3px] bottom-[-3px] w-[2px] bg-[#222222]"
                style={{ left: `${limitMarkerPercent}%` }}
                aria-hidden="true"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#6E675F] tabular-nums">
              <span>Financiado: {formatCurrencyBRL(simulation.financedAmount)}</span>
              <span>Teto 30%: {formatCurrencyBRL(simulation.maxAllowedInstallment)}</span>
            </div>
          </div>

          <p className={`flex items-start gap-1.5 text-xs font-medium ${statusConfig.text}`}>
            <StatusIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{statusConfig.label}</span>
          </p>

          <button
            type="button"
            onClick={handleSendSimulation}
            className="flex min-h-[42px] w-full items-center justify-center gap-2 bg-[#222222] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:bg-[#3A3835]"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#E5CCA0]" />
            <span>Validar simulação deste imóvel</span>
          </button>
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-[#6E675F]">
        Estimativa educativa com taxa referencial de ~{(simulation.effectiveAnnualRate * 100).toFixed(2)}%
        a.a. Valores finais, CET, seguros e aprovação dependem de análise oficial da instituição
        financeira.
      </p>
    </section>
  );
}
