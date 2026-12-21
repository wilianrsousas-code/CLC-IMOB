import { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileCheck2,
  MessageCircle,
  Scale,
} from 'lucide-react';
import { McmvCalculator } from '../components/McmvCalculator';
import { SafeImage } from '../components/SafeImage';
import { formatCurrencyBRL } from '../config/siteConfig';
import { AppLink } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { MEDIA_ASSETS } from '../data/demoProperties';
import {
  MCMV_DOCUMENT_CHECKLIST,
  MCMV_EASY_STEPS,
  MCMV_FAQ_ITEMS,
  McmvFaqItem,
} from '../data/mcmvContent';
import { MCMV_BRACKETS } from '../services/mcmvCalculator';

const FAQ_TABS: Array<{ id: 'todos' | McmvFaqItem['category']; label: string }> = [
  { id: 'todos', label: 'Todas as dúvidas' },
  { id: 'regras', label: 'Regras e faixas' },
  { id: 'parcelas', label: 'Parcelas e renda' },
  { id: 'fgts', label: 'FGTS e subsídio' },
  { id: 'documentos', label: 'Documentação e crédito' },
];

export function McmvPage() {
  const { openWhatsApp } = useWhatsApp();
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [faqFilter, setFaqFilter] = useState<'todos' | McmvFaqItem['category']>('todos');
  const [openFaqId, setOpenFaqId] = useState<string>(MCMV_FAQ_ITEMS[0]?.id ?? '');

  const toggleDoc = (id: string) => {
    setCheckedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedDocsCount = MCMV_DOCUMENT_CHECKLIST.filter((d) => checkedDocs[d.id]).length;

  const visibleFaqs =
    faqFilter === 'todos'
      ? MCMV_FAQ_ITEMS
      : MCMV_FAQ_ITEMS.filter((item) => item.category === faqFilter);

  const scrollToSimulator = () => {
    const el = document.getElementById('simulador-mcmv');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-[#FAF6EF] pb-20">
      {/* 1. HERO EDITORIAL — MINHA CASA, MINHA VIDA FAÇA FÁCIL */}
      <section className="border-b border-[#E6DFD3] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
                  Guia CLC · Minha Casa, Minha Vida · Faça Fácil
                </p>
                <h1 className="mt-3 font-serif text-4xl leading-[1.1] font-medium text-[#222222] sm:text-5xl">
                  Entenda o programa com clareza e planeje sua parcela com segurança.
                </h1>
                <p className="mt-5 max-w-2xl text-sm leading-[1.8] text-[#4A4844] sm:text-base">
                  Reunimos em um só lugar as faixas de renda, o simulador interativo de
                  comprometimento de 30%, o passo a passo descomplicado e respostas objetivas para
                  você dar o próximo passo rumo ao seu imóvel em Franco da Rocha, Caieiras,
                  Francisco Morato e Jundiaí.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={scrollToSimulator}
                  className="inline-flex min-h-[46px] items-center gap-2 bg-[#C9A03B] px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#222222] transition-colors hover:bg-[#B89030] whitespace-nowrap"
                >
                  <span>Abrir simulador de parcela</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <AppLink
                  to="/comprar?preco=0-500000"
                  className="inline-flex min-h-[46px] items-center gap-2 border border-[#222222] px-6 py-3 text-xs font-medium tracking-[0.1em] uppercase text-[#222222] transition-colors hover:bg-[#FAF6EF] whitespace-nowrap"
                >
                  <span>Ver imóveis até R$ 500 mil</span>
                </AppLink>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-full min-h-[280px] overflow-hidden border border-[#E6DFD3] bg-[#F2ECE1]">
                <SafeImage
                  src={MEDIA_ASSETS.lancamentoEmpreendimento}
                  alt="Empreendimento residencial contemporâneo cercado por áreas verdes"
                  loading="eager"
                  fallbackTitle="Minha Casa, Minha Vida — CLC"
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#222222]/80 via-[#222222]/35 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute right-5 bottom-4 left-5 text-[#FFFFFF]">
                  <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#E5CCA0]">
                    Atendimento consultivo e transparente
                  </p>
                  <p className="mt-1 font-serif text-xl leading-snug">
                    Sem promessas irreais: clareza sobre juros, entrada, FGTS e limite de 30%.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUADRO VISUAL DAS FAIXAS DO PROGRAMA */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="flex flex-col gap-4 border-b border-[#E6DFD3] pb-7 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
              Visão geral das faixas
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#222222] sm:text-4xl">
              Como funcionam as faixas de renda do Minha Casa, Minha Vida
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#6E675F]">
            Parâmetros referenciais para a Região Sudeste. Limites por município e condições
            vigentes são sempre confirmados na simulação oficial junto à instituição financeira.
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MCMV_BRACKETS.map((bracket, idx) => (
            <article
              key={bracket.id}
              className="flex flex-col justify-between border border-[#E6DFD3] border-t-2 border-t-[#C9A03B] bg-[#FFFFFF] p-6"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#6E675F] tabular-nums">
                  <span className="font-serif text-lg font-medium text-[#C9A03B]">
                    0{idx + 1}.
                  </span>
                  <span>
                    {bracket.eligibleForSubsidy ? 'Com potencial subsídio' : 'Juros diferenciados'}
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-2xl font-medium text-[#222222]">
                  {bracket.name}
                </h3>

                <dl className="mt-4 space-y-3 border-y border-[#F2ECE1] py-4 text-xs tabular-nums">
                  <div>
                    <dt className="uppercase tracking-[0.08em] text-[#6E675F]">Renda familiar bruta</dt>
                    <dd className="mt-1 text-sm font-semibold text-[#222222]">
                      {bracket.incomeRangeLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-[0.08em] text-[#6E675F]">
                      Teto referencial do imóvel
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#222222]">
                      Até {formatCurrencyBRL(bracket.propertyCap)}
                    </dd>
                  </div>
                  <div>
                    <dt className="uppercase tracking-[0.08em] text-[#6E675F]">
                      Taxa de referência inicial
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#A6822A]">
                      ~{(bracket.baseAnnualRate * 100).toFixed(2)}% a.a.
                      {bracket.fgtsDiscount > 0 ? ' (menor para cotista FGTS)' : ''}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-xs leading-relaxed text-[#4A4844]">{bracket.shortNote}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. CALCULADORA INTELIGENTE DE VIABILIDADE E COMPROMETIMENTO */}
      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 lg:px-10 lg:pb-20">
        <McmvCalculator />
      </section>

      {/* 4. JORNADA "FAÇA FÁCIL" + CHECKLIST INTERATIVO DE DOCUMENTOS */}
      <section className="border-y border-[#E6DFD3] bg-[#FFFFFF] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* 5 passos simples */}
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
                Faça Fácil · Passo a passo
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-[#222222] sm:text-4xl">
                Cinco etapas claras do planejamento até as chaves
              </h2>

              <ol className="mt-8 space-y-6">
                {MCMV_EASY_STEPS.map((step) => (
                  <li
                    key={step.number}
                    className="grid grid-cols-1 gap-3 border-t border-[#F2ECE1] pt-6 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-2">
                      <span className="font-serif text-3xl font-medium text-[#C9A03B] tabular-nums">
                        {step.number}.
                      </span>
                    </div>
                    <div className="sm:col-span-10">
                      <h3 className="font-serif text-2xl font-medium text-[#222222]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-[#A6822A]">{step.summary}</p>
                      <p className="mt-2 text-sm leading-relaxed text-[#4A4844]">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Checklist interativo de documentos */}
            <aside className="lg:col-span-5">
              <div className="border border-[#E6DFD3] bg-[#FAF6EF] p-6 sm:p-8 lg:sticky lg:top-24">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#A6822A]">
                    <FileCheck2 className="h-4 w-4 text-[#C9A03B]" />
                    <span>Checklist interativo</span>
                  </div>
                  <span className="text-xs font-semibold text-[#222222] tabular-nums">
                    {completedDocsCount}/{MCMV_DOCUMENT_CHECKLIST.length} prontos
                  </span>
                </div>

                <h3 className="mt-2 font-serif text-2xl font-medium text-[#222222]">
                  Documentos para iniciar sua análise
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A4844]">
                  Marque os itens que você já possui separados para visualizar o quanto está perto
                  da sua análise oficial de crédito.
                </p>

                <ul className="mt-5 space-y-3">
                  {MCMV_DOCUMENT_CHECKLIST.map((doc) => {
                    const checked = Boolean(checkedDocs[doc.id]);
                    return (
                      <li key={doc.id}>
                        <button
                          type="button"
                          onClick={() => toggleDoc(doc.id)}
                          aria-pressed={checked}
                          className={`flex w-full items-start gap-3 border p-3.5 text-left transition-colors ${
                            checked
                              ? 'border-[#C9A03B] bg-[#FFFFFF]'
                              : 'border-[#E6DFD3] bg-[#FFFFFF]/70 hover:border-[#222222]/40'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border ${
                              checked
                                ? 'border-[#222222] bg-[#222222] text-[#E5CCA0]'
                                : 'border-[#C9A03B] bg-[#FFFFFF]'
                            }`}
                            aria-hidden="true"
                          >
                            {checked && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <span>
                            <span
                              className={`block text-xs font-semibold ${
                                checked ? 'text-[#222222] line-through opacity-75' : 'text-[#222222]'
                              }`}
                            >
                              {doc.label}
                            </span>
                            <span className="mt-1 block text-[11px] leading-relaxed text-[#6E675F]">
                              {doc.note}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-6 border-t border-[#E6DFD3] pt-5">
                  <button
                    type="button"
                    onClick={() =>
                      openWhatsApp({
                        subject: 'Orientação Documental MCMV — CLC Imobiliária',
                        message: `Olá, CLC Imobiliária! Conferi o checklist do Minha Casa, Minha Vida no site (${completedDocsCount} de ${MCMV_DOCUMENT_CHECKLIST.length} documentos separados) e gostaria de tirar dúvidas sobre como iniciar minha análise de crédito.`,
                      })
                    }
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#222222] px-5 py-3 text-xs font-semibold tracking-[0.1em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#3A3835]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#E5CCA0]" />
                    <span>Tirar dúvidas sobre documentos</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 5. PERGUNTAS FREQUENTES (FAQ COMPLETO) */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
                Perguntas Frequentes (FAQ)
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-[#222222] sm:text-4xl">
                Respostas diretas sobre o Minha Casa, Minha Vida
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4A4844]">
                Filtre por assunto para esclarecer regras de renda, uso do FGTS, diferença entre
                Price e SAC e custos extras do financiamento.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
              {FAQ_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFaqFilter(tab.id);
                    const nextList =
                      tab.id === 'todos'
                        ? MCMV_FAQ_ITEMS
                        : MCMV_FAQ_ITEMS.filter((i) => i.category === tab.id);
                    if (nextList[0]) setOpenFaqId(nextList[0].id);
                  }}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    faqFilter === tab.id
                      ? 'bg-[#222222] text-[#FFFFFF]'
                      : 'border border-[#E6DFD3] bg-[#FFFFFF] text-[#4A4844] hover:border-[#222222] hover:text-[#222222]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="divide-y divide-[#E6DFD3] border border-[#E6DFD3] bg-[#FFFFFF]">
              {visibleFaqs.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#FAF6EF]/50"
                    >
                      <span className="font-serif text-xl font-medium text-[#222222] sm:text-2xl">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#A6822A] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-6 text-sm leading-[1.8] text-[#4A4844]">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. COMPROMISSO DE CONFORMIDADE E TRANSPARÊNCIA */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-7 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#A6822A]">
                <Scale className="h-4 w-4 text-[#C9A03B]" aria-hidden="true" />
                <span>Conformidade, Ética e Transparência</span>
              </div>
              <h2 className="font-serif text-2xl font-medium text-[#222222] sm:text-3xl">
                Compromisso CLC Imobiliária com informações responsáveis
              </h2>
              <p className="text-sm leading-relaxed text-[#4A4844]">
                Em alinhamento com as boas práticas do mercado imobiliário (COFECI/CRECI), com a
                LGPD e com as normas do Sistema Financeiro da Habitação, a CLC Imobiliária não
                promete aprovação garantida de financiamento, não divulga taxas não confirmadas como
                definitivas e orienta sempre a conferência oficial junto à Caixa Econômica Federal
                ou instituição financeira escolhida antes de qualquer assinatura contratual.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <AppLink
                to="/contato"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#222222] px-6 py-3 text-xs font-semibold tracking-[0.1em] uppercase text-[#222222] transition-colors hover:bg-[#222222] hover:text-[#FFFFFF] whitespace-nowrap"
              >
                <span>Falar com um consultor</span>
                <ArrowRight className="h-4 w-4" />
              </AppLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
