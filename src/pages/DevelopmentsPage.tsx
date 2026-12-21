import React, { useEffect, useState } from 'react';
import { ArrowRight, Building2, Check, MapPin, MessageCircle } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { formatCurrencyBRL } from '../config/siteConfig';
import { AppLink } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { submitPublicLead } from '../services/firestoreService';
import { propertyRepository } from '../services/propertyRepository';
import { DevelopmentFloorPlan, PartnerDevelopment } from '../types/property';

function ArchitecturalFloorPlanDiagram({ plan }: { plan: DevelopmentFloorPlan }) {
  return (
    <div className="border border-[#E6DFD3] bg-[#FAF6EF] p-5">
      <div className="flex items-center justify-between text-xs text-[#6E675F]">
        <span className="font-medium uppercase tracking-[0.12em] text-[#A6822A]">
          Esquema de planta ilustrativo
        </span>
        <span className="tabular-nums font-semibold text-[#222222]">{plan.areaSqm} m²</span>
      </div>
      <svg
        viewBox="0 0 360 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`Desenho esquemático ilustrativo da ${plan.title}`}
        className="mt-4 h-44 w-full"
      >
        <rect x="16" y="16" width="328" height="168" stroke="#222222" strokeWidth="1.5" fill="#FFFFFF" />
        {/* Varanda */}
        <rect x="16" y="16" width="130" height="44" fill="#FAF6EF" stroke="#C9A03B" strokeWidth="1.2" />
        <text x="81" y="42" textAnchor="middle" fill="#6E675F" fontSize="10" fontFamily="Montserrat, sans-serif">
          {plan.layoutType === 'garden' ? 'TERRAÇO / GARDEN' : 'VARANDA'}
        </text>
        {/* Living */}
        <rect x="16" y="60" width="130" height="124" stroke="#222222" strokeWidth="1" />
        <text x="81" y="124" textAnchor="middle" fill="#222222" fontSize="11" fontFamily="Montserrat, sans-serif">
          ESTAR & JANTAR
        </text>
        {/* Cozinha / Serviço */}
        <rect x="146" y="16" width="84" height="84" stroke="#222222" strokeWidth="1" />
        <text x="188" y="62" textAnchor="middle" fill="#4A4844" fontSize="10" fontFamily="Montserrat, sans-serif">
          COZINHA
        </text>
        {/* Banho */}
        <rect x="146" y="100" width="84" height="84" stroke="#222222" strokeWidth="1" />
        <text x="188" y="146" textAnchor="middle" fill="#4A4844" fontSize="10" fontFamily="Montserrat, sans-serif">
          {plan.bathrooms > 1 ? 'BANHO / CIRC.' : 'BANHEIRO'}
        </text>
        {/* Dormitórios */}
        <rect x="230" y="16" width="114" height="84" stroke="#222222" strokeWidth="1" />
        <text x="287" y="62" textAnchor="middle" fill="#222222" fontSize="10" fontFamily="Montserrat, sans-serif">
          {plan.suites ? 'SUÍTE' : 'DORM. 01'}
        </text>
        <rect x="230" y="100" width="114" height="84" stroke="#222222" strokeWidth="1" />
        <text x="287" y="146" textAnchor="middle" fill="#222222" fontSize="10" fontFamily="Montserrat, sans-serif">
          {plan.bedrooms >= 3 ? 'DORMS. 02 e 03' : 'DORM. 02'}
        </text>
      </svg>
    </div>
  );
}

interface DevelopmentsPageProps {
  selectedSlug?: string;
}

export function DevelopmentsPage({ selectedSlug }: DevelopmentsPageProps) {
  const { openWhatsApp } = useWhatsApp();
  const [developments, setDevelopments] = useState<PartnerDevelopment[]>([]);
  const [activeDevId, setActiveDevId] = useState<string>('');
  const [activePlanId, setActivePlanId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Formulário de interesse em lançamento
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    propertyRepository.getAllDevelopments().then((items) => {
      if (!active) return;
      setDevelopments(items);
      const matched = selectedSlug ? items.find((d) => d.slug === selectedSlug) : items[0];
      const chosen = matched ?? items[0];
      if (chosen) {
        setActiveDevId(chosen.id);
        setActivePlanId(chosen.floorPlans[0]?.id ?? '');
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [selectedSlug]);

  const currentDev = developments.find((d) => d.id === activeDevId) ?? developments[0];
  const currentPlan =
    currentDev?.floorPlans.find((fp) => fp.id === activePlanId) ?? currentDev?.floorPlans[0];

  const handleSelectDevelopment = (dev: PartnerDevelopment) => {
    setActiveDevId(dev.id);
    setActivePlanId(dev.floorPlans[0]?.id ?? '');
    setSubmitted(false);
    setFormError('');
  };

  const handleSubmitInterest = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (name.trim().length < 2) {
      setFormError('Informe seu nome para solicitar o material do empreendimento.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setFormError('Informe um telefone ou WhatsApp válido com DDD.');
      return;
    }
    if (!consent) {
      setFormError('Confirme a ciência da Política de Privacidade.');
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicLead({
        source: 'development_interest',
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        city: currentDev?.city,
        neighborhood: currentDev?.neighborhood,
        propertyCode: currentDev?.referenceCode,
        subject: currentDev ? `Lançamento — ${currentDev.projectName}` : 'Interesse em lançamento',
        message: currentDev
          ? `Solicitação de book, plantas e condições para ${currentDev.projectName} (${currentDev.city}).`
          : 'Interesse em lançamentos parceiros.',
      });
      setSubmitted(true);
    } catch {
      setFormError('Não foi possível registrar agora. Você pode enviar diretamente pelo WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF6EF] pb-20">
      {/* Cabeçalho da página de Lançamentos e Parcerias */}
      <section className="border-b border-[#E6DFD3] bg-[#FFFFFF] py-14 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
                Lançamentos & Parcerias Comerciais
              </p>
              <h1 className="mt-2 font-serif text-3xl leading-tight font-medium text-[#222222] sm:text-5xl">
                Empreendimentos de construtoras parceiras
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#4A4844] sm:text-base">
                Espaço dedicado à divulgação estruturada de lançamentos residenciais e comerciais
                na Bacia do Juqueri, Jundiaí e região, com perspectivas, plantas, estágio de obra e
                informações comerciais confirmadas.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <button
                type="button"
                onClick={() =>
                  openWhatsApp({
                    subject: 'Interesse em Lançamentos — CLC Imobiliária',
                    message:
                      'Olá, CLC Imobiliária! Gostaria de receber informações sobre lançamentos imobiliários disponíveis na região.',
                  })
                }
                className="inline-flex min-h-[46px] items-center gap-2 bg-[#222222] px-6 py-3 text-xs font-semibold tracking-[0.1em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#3A3835] whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 text-[#E5CCA0]" />
                <span>Consultar lançamentos</span>
              </button>
            </div>
          </div>

          <div className="mt-8 border border-[#E6DFD3] bg-[#FAF6EF] px-5 py-4 text-xs leading-relaxed text-[#4A4844]">
            <strong className="font-semibold text-[#222222]">
              Estrutura preparada para futuras parcerias:
            </strong>{' '}
            Os empreendimentos abaixo são modelos demonstrativos criados para ilustrar a
            apresentação técnica de lançamentos. A plataforma está pronta para receber parcerias
            comerciais oficiais com construtoras e incorporadoras atuantes na região — como futuras
            frentes com a VIC Engenharia e outras construtoras — publicando nomes, tabelas e marcas
            exclusivamente após autorização formal.
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
        {loading || !currentDev ? (
          <div className="h-96 animate-pulse border border-[#E6DFD3] bg-[#FFFFFF]" />
        ) : (
          <div className="space-y-12">
            {/* Seletor de empreendimentos cadastrados */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {developments.map((dev) => {
                const selected = dev.id === currentDev.id;
                return (
                  <button
                    key={dev.id}
                    type="button"
                    onClick={() => handleSelectDevelopment(dev)}
                    className={`flex flex-col justify-between border p-6 text-left transition-colors ${
                      selected
                        ? 'border-[#C9A03B] bg-[#FFFFFF]'
                        : 'border-[#E6DFD3] bg-[#FFFFFF]/70 hover:border-[#222222]/40'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A4844]">
                        <span className="font-semibold uppercase tracking-[0.1em] text-[#A6822A]">
                          {dev.stage}
                        </span>
                        <span className="tabular-nums">Ref. {dev.referenceCode}</span>
                      </div>
                      <h2 className="mt-2 font-serif text-2xl font-medium text-[#222222]">
                        {dev.projectName}
                      </h2>
                      <p className="mt-1 text-xs text-[#6E675F]">{dev.developerName}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2ECE1] pt-3 text-xs text-[#4A4844]">
                      <span>
                        {dev.neighborhood}, {dev.city} — SP
                      </span>
                      <span className="font-medium text-[#222222]">{dev.areaRange}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Ficha completa do empreendimento selecionado */}
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-8">
                {/* Perspectivas */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {currentDev.images.map((img, i) => (
                    <div
                      key={`${img.url}-${i}`}
                      className={`overflow-hidden border border-[#E6DFD3] bg-[#FFFFFF] ${
                        i === 0 ? 'sm:col-span-2 aspect-[16/9]' : 'aspect-[4/3]'
                      }`}
                    >
                      <SafeImage
                        src={img.url}
                        alt={img.alt}
                        fallbackTitle={currentDev.projectName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                {/* Dados estruturados do empreendimento */}
                <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#4A4844]">
                    <span className="font-semibold uppercase tracking-[0.1em] text-[#A6822A]">
                      {currentDev.stage}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentDev.developerName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Ref. {currentDev.referenceCode}</span>
                  </div>

                  <h2 className="mt-3 font-serif text-3xl font-medium text-[#222222] sm:text-4xl">
                    {currentDev.projectName}
                  </h2>

                  <p className="mt-2 flex items-center gap-1.5 text-sm text-[#4A4844]">
                    <MapPin className="h-4 w-4 text-[#C9A03B]" aria-hidden="true" />
                    <span>{currentDev.locationNote}</span>
                  </p>

                  <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-[#F2ECE1] py-5 sm:grid-cols-3 tabular-nums">
                    <div>
                      <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#6E675F]">
                        Tipologias
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[#222222]">
                        {currentDev.typologySummary}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#6E675F]">
                        Metragens
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[#222222]">
                        {currentDev.areaRange}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#6E675F]">
                        Referência de valor
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[#222222]">
                        {currentDev.startingPrice
                          ? `A partir de ${formatCurrencyBRL(currentDev.startingPrice)}`
                          : 'Sob consulta'}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-6 text-sm leading-relaxed text-[#4A4844]">
                    {currentDev.description}
                  </p>

                  {/* Características */}
                  <div className="mt-7 border-t border-[#F2ECE1] pt-6">
                    <h3 className="font-serif text-2xl font-medium text-[#222222]">
                      Diferenciais do empreendimento
                    </h3>
                    <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {currentDev.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-sm text-[#4A4844]">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#C9A03B]" aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Plantas */}
                  {currentPlan && (
                    <div className="mt-8 border-t border-[#F2ECE1] pt-7">
                      <h3 className="font-serif text-2xl font-medium text-[#222222]">
                        Plantas disponíveis
                      </h3>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {currentDev.floorPlans.map((fp) => (
                          <button
                            key={fp.id}
                            type="button"
                            onClick={() => setActivePlanId(fp.id)}
                            className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                              fp.id === currentPlan.id
                                ? 'bg-[#222222] text-[#FFFFFF]'
                                : 'border border-[#E6DFD3] bg-[#FAF6EF] text-[#4A4844] hover:text-[#222222]'
                            }`}
                          >
                            {fp.areaSqm} m² · {fp.bedrooms} dorms.
                          </button>
                        ))}
                      </div>

                      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 md:items-center">
                        <ArchitecturalFloorPlanDiagram plan={currentPlan} />
                        <div className="space-y-3">
                          <h4 className="font-serif text-2xl font-medium text-[#222222]">
                            {currentPlan.title}
                          </h4>
                          <p className="text-xs text-[#4A4844] tabular-nums">
                            {currentPlan.areaSqm} m² · {currentPlan.bedrooms} dormitórios
                            {currentPlan.suites ? ` (${currentPlan.suites} suíte)` : ''} ·{' '}
                            {currentPlan.bathrooms}{' '}
                            {currentPlan.bathrooms === 1 ? 'banheiro' : 'banheiros'} ·{' '}
                            {currentPlan.parkingSpaces}{' '}
                            {currentPlan.parkingSpaces === 1 ? 'vaga' : 'vagas'}
                          </p>
                          <ul className="space-y-2 pt-2">
                            {currentPlan.highlights.map((item) => (
                              <li key={item} className="flex items-start gap-2 text-sm text-[#4A4844]">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#C9A03B]" aria-hidden="true" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Informações comerciais confirmadas */}
                  <div className="mt-8 border-t border-[#F2ECE1] pt-6">
                    <h3 className="font-serif text-xl font-medium text-[#222222]">
                      Informações comerciais
                    </h3>
                    <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#6E675F]">
                      {currentDev.confirmedCommercialInfo.map((info) => (
                        <li key={info}>{info}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Formulário de interesse no lançamento */}
              <aside className="lg:col-span-4 space-y-6">
                <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-6 sm:p-7">
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A6822A]">
                    Receba o material completo
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-medium text-[#222222]">
                    Interesse em {currentDev.projectName}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4A4844]">
                    Solicite book, plantas atualizadas e condições comerciais confirmadas.
                  </p>

                  {submitted ? (
                    <div className="mt-5 space-y-4 border border-[#E6DFD3] bg-[#FAF6EF] p-5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#222222]">
                        <Check className="h-4 w-4 text-[#A6822A]" />
                        <span>Solicitação pronta para encaminhamento</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#4A4844]">
                        Encaminhe seus dados diretamente pelo WhatsApp da CLC Imobiliária para
                        receber o material deste empreendimento.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          openWhatsApp({
                            subject: `Lançamento — ${currentDev.projectName}`,
                            referenceCode: currentDev.referenceCode,
                            message: `Olá, CLC Imobiliária! Tenho interesse no empreendimento "${currentDev.projectName}" (${currentDev.city}) — Ref. ${currentDev.referenceCode}.\nNome: ${name.trim()}\nTelefone: ${phone.trim()}${
                              email.trim() ? `\nE-mail: ${email.trim()}` : ''
                            }`,
                          })
                        }
                        className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#222222] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#3A3835]"
                      >
                        <MessageCircle className="h-4 w-4 text-[#E5CCA0]" />
                        <span>Enviar pelo WhatsApp</span>
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitInterest} className="mt-5 space-y-4" noValidate>
                      <div>
                        <label htmlFor="dev-name" className="block text-xs font-medium text-[#222222]">
                          Nome completo *
                        </label>
                        <input
                          id="dev-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Seu nome"
                          className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label htmlFor="dev-phone" className="block text-xs font-medium text-[#222222]">
                          Telefone / WhatsApp *
                        </label>
                        <input
                          id="dev-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="(11) 90000-0000"
                          className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                        />
                      </div>
                      <div>
                        <label htmlFor="dev-email" className="block text-xs font-medium text-[#222222]">
                          E-mail (opcional)
                        </label>
                        <input
                          id="dev-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="seuemail@exemplo.com"
                          className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                        />
                      </div>

                      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4A4844]">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => setConsent(e.target.checked)}
                          className="mt-0.5 h-4 w-4 accent-[#C9A03B]"
                        />
                        <span>
                          Li e estou ciente da{' '}
                          <AppLink to="/privacidade" className="underline text-[#222222]">
                            Política de Privacidade
                          </AppLink>
                          .
                        </span>
                      </label>

                      {formError && (
                        <p role="alert" className="text-xs font-medium text-[#8B2E2E]">
                          {formError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex min-h-[46px] w-full items-center justify-center bg-[#C9A03B] px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#222222] transition-colors hover:bg-[#B89030] disabled:opacity-60"
                      >
                        {submitting ? 'Registrando...' : 'Solicitar informações'}
                      </button>
                    </form>
                  )}
                </div>

                {/* Convite institucional a construtoras parceiras */}
                <div className="border border-[#E6DFD3] bg-[#222222] p-6 sm:p-7 text-[#FAF6EF]">
                  <Building2 className="h-6 w-6 text-[#C9A03B]" strokeWidth={1.5} />
                  <h3 className="mt-3 font-serif text-2xl font-medium text-[#FFFFFF]">
                    Parcerias com construtoras e loteadoras
                  </h3>
                  <p className="mt-3 text-xs leading-relaxed text-[#FAF6EF]/80">
                    A CLC Imobiliária estrutura um canal comercial sério e preparado para divulgar
                    empreendimentos na Bacia do Juqueri e Jundiaí. Construtoras e incorporadoras
                    interessadas em apresentar seus projetos podem iniciar uma conversa com nossa
                    equipe.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      openWhatsApp({
                        subject: 'Parceria comercial — Construtoras e Incorporadoras',
                        message:
                          'Olá, CLC Imobiliária! Represento uma construtora/incorporadora e gostaria de conversar sobre parceria para divulgação de empreendimentos na região.',
                      })
                    }
                    className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#C9A03B] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#E5CCA0] transition-colors hover:bg-[#C9A03B] hover:text-[#222222]"
                  >
                    <span>Propor parceria comercial</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
