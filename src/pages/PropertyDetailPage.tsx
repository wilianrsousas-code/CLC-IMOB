import React, { useEffect, useState } from 'react';
import { applyPageMeta } from '../config/seo';
import { track } from '../services/analytics';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Calendar,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Heart,
  MapPin,
  Maximize2,
  MessageCircle,
  Scale,
  Share2,
} from 'lucide-react';
import { PropertyCard } from '../components/PropertyCard';
import { PropertyFinancingWidget } from '../components/PropertyFinancingWidget';
import { SafeImage } from '../components/SafeImage';
import { formatArea, formatCurrencyBRL } from '../config/siteConfig';
import { useFavorites } from '../context/FavoritesContext';
import { AppLink } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { submitPublicLead } from '../services/firestoreService';
import {
  CATEGORY_LABELS,
  LAND_PURPOSE_LABELS,
  propertyRepository,
  PURPOSE_LABELS,
} from '../services/propertyRepository';
import { PropertyListing } from '../types/property';

interface PropertyDetailPageProps {
  slug: string;
}

export function PropertyDetailPage({ slug }: PropertyDetailPageProps) {
  const { openWhatsApp } = useWhatsApp();
  const { isFavorite, isCompared, toggleFavorite, toggleCompare } = useFavorites();
  const [property, setProperty] = useState<PropertyListing | null>(null);
  const [similar, setSimilar] = useState<PropertyListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);

  // Formulário de interesse / solicitação de visita
  const [requestType, setRequestType] = useState<'informacoes' | 'visita'>('visita');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredPeriod, setPreferredPeriod] = useState('Manhã');
  const [notes, setNotes] = useState('');
  const [consent, setConsent] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveImgIndex(0);
    setFormSubmitted(false);
    setFormError('');

    const load = async () => {
      const found = await propertyRepository.getPropertyBySlug(slug);
      if (!active) return;
      setProperty(found);
      if (found) {
        // Título e descrição próprios do imóvel (Google e compartilhamento).
        document.title = `${found.title} — Novo Solo`;
        applyPageMeta(window.location.pathname, document.title, found.summary);
        // GA4: imóvel visto (relatórios de "itens mais vistos").
        track('view_item', {
          currency: 'BRL',
          value: typeof found.price === 'number' ? found.price : undefined,
          items: [
            {
              item_id: found.referenceCode,
              item_name: found.title,
              item_category: found.category,
              item_category2: found.purpose,
              item_category3: found.city,
              item_category4: found.neighborhood,
              price: typeof found.price === 'number' ? found.price : undefined,
            },
          ],
        });
        const related = await propertyRepository.getSimilarProperties(found, 3);
        if (active) setSimilar(related);
      }
    };

    // Se a leitura falhar (rede), a página não fica presa em "carregando".
    load()
      .catch(() => {
        if (active) setProperty(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="h-[460px] animate-pulse border border-[#E8DDCD] bg-[#FFFFFF]" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
          Imóvel não localizado
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium text-[#3B2614]">
          Este imóvel não está disponível no momento
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#5A4A3C]">
          O anúncio pode ter sido atualizado ou removido do catálogo. Explore outras oportunidades
          na nossa página de imóveis.
        </p>
        <div className="mt-8">
          <AppLink
            to="/imoveis"
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#3B2614] px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#FFFFFF] hover:bg-[#4A3626]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar ao catálogo</span>
          </AppLink>
        </div>
      </div>
    );
  }

  const isLand = property.category === 'terreno';
  const isCommercial = property.category === 'comercial';
  const images = property.images;
  const activeImage = images[activeImgIndex] ?? images[0];

  const handlePrevImage = () => {
    setActiveImgIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImgIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2600);
    } catch {
      setLinkCopied(false);
    }
  };

  const handleShareWhatsApp = () => {
    openWhatsApp({
      subject: `Compartilhar — ${property.referenceCode}`,
      referenceCode: property.referenceCode,
      message: `Confira este imóvel na Novo Solo:\n${property.title}\n${property.neighborhood}, ${property.city} — SP\nCódigo: ${property.referenceCode}\nLink: ${window.location.href}`,
    });
  };

  const handleDirectWhatsApp = (mode: 'atendimento' | 'visita') => {
    const actionText =
      mode === 'visita'
        ? `Gostaria de solicitar o agendamento de uma visita ao imóvel`
        : `Gostaria de receber mais informações sobre o imóvel`;

    openWhatsApp({
      subject:
        mode === 'visita'
          ? `Solicitar visita — ${property.referenceCode}`
          : `Atendimento — ${property.referenceCode}`,
      referenceCode: property.referenceCode,
      message: `Olá, Novo Solo! ${actionText} "${property.title}" (${property.neighborhood}, ${property.city}) — Código de referência: ${property.referenceCode}.`,
    });
  };

  const buildLeadMessage = () => {
    const lines = [
      `Olá, Novo Solo!`,
      requestType === 'visita'
        ? `Gostaria de solicitar uma visita ao imóvel:`
        : `Tenho interesse em mais informações sobre o imóvel:`,
      `• Imóvel: ${property.title}`,
      `• Código: ${property.referenceCode}`,
      `• Localização: ${property.neighborhood}, ${property.city}`,
      `• Nome: ${name.trim()}`,
      `• Telefone: ${phone.trim()}`,
    ];
    if (email.trim()) lines.push(`• E-mail: ${email.trim()}`);
    if (requestType === 'visita') lines.push(`• Período de preferência: ${preferredPeriod}`);
    if (notes.trim()) lines.push(`• Mensagem: ${notes.trim()}`);
    return lines.join('\n');
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (name.trim().length < 2) {
      setFormError('Informe seu nome para continuarmos.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setFormError('Informe um telefone ou WhatsApp válido com DDD.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('O e-mail informado não parece válido.');
      return;
    }
    if (!consent) {
      setFormError('Confirme a ciência da Política de Privacidade para enviar sua solicitação.');
      return;
    }

    setSubmitting(true);
    try {
      await submitPublicLead({
        source: 'property_detail',
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        city: property.city,
        neighborhood: property.neighborhood,
        propertyCode: property.referenceCode,
        subject:
          requestType === 'visita'
            ? `Pedido de visita — ${property.referenceCode}`
            : `Interesse no imóvel — ${property.referenceCode}`,
        message: [
          `Imóvel: ${property.title}`,
          requestType === 'visita' ? `Período preferencial: ${preferredPeriod}` : '',
          notes.trim(),
        ]
          .filter(Boolean)
          .join(' | '),
      });
      setFormSubmitted(true);
    } catch {
      setFormError(
        'Não foi possível registrar sua solicitação agora. Você pode encaminhar os dados pelo WhatsApp acima.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FCF5EE] pb-20">
      {/* Navegação de retorno e compartilhamento */}
      <div className="border-b border-[#E8DDCD] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3 text-xs text-[#5A4A3C]">
            <AppLink
              to={
                property.category === 'terreno'
                  ? '/terrenos'
                  : property.purpose === 'locacao'
                  ? '/alugar'
                  : '/comprar'
              }
              className="inline-flex items-center gap-1.5 font-medium text-[#3B2614] transition-colors hover:text-[#8F5A22]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar ao catálogo</span>
            </AppLink>
            <span aria-hidden="true">/</span>
            <span>{property.city}</span>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#3B2614] tabular-nums">
              Ref. {property.referenceCode}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavorite(property.id)}
              aria-pressed={isFavorite(property.id)}
              className={`inline-flex h-9 items-center gap-1.5 border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                isFavorite(property.id)
                  ? 'border-[#C3853A] bg-[#FCF5EE] text-[#3B2614]'
                  : 'border-[#E8DDCD] text-[#3B2614] hover:border-[#3B2614]'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  isFavorite(property.id) ? 'fill-[#8F5A22] text-[#8F5A22]' : ''
                }`}
              />
              <span>{isFavorite(property.id) ? 'Salvo' : 'Favoritar'}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(property.id)}
              aria-pressed={isCompared(property.id)}
              className={`inline-flex h-9 items-center gap-1.5 border px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                isCompared(property.id)
                  ? 'border-[#3B2614] bg-[#3B2614] text-[#EBC79A]'
                  : 'border-[#E8DDCD] text-[#3B2614] hover:border-[#3B2614]'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>{isCompared(property.id) ? 'No comparador' : 'Comparar'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex h-9 items-center gap-1.5 border border-[#E8DDCD] px-3 text-xs font-medium text-[#3B2614] transition-colors hover:border-[#3B2614] whitespace-nowrap"
            >
              {linkCopied ? (
                <Check className="h-3.5 w-3.5 text-[#8F5A22]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{linkCopied ? 'Link copiado' : 'Copiar link'}</span>
            </button>
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="inline-flex h-9 items-center gap-1.5 border border-[#E8DDCD] px-3 text-xs font-medium text-[#3B2614] transition-colors hover:border-[#3B2614] whitespace-nowrap"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Compartilhar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Conteúdo principal */}
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-10">
        {property.isDemo && (
          <div className="mb-6 border border-[#E8DDCD] bg-[#FFFFFF] px-4 py-3 text-xs text-[#5A4A3C]">
            <strong className="font-semibold text-[#3B2614]">Imóvel ilustrativo:</strong>{' '}
            este anúncio é um exemplo de como os imóveis aparecem no site. As fotos, medidas e
            valores não correspondem a um imóvel disponível.
          </div>
        )}

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Coluna principal: Galeria + descrição + características + localização */}
          <div className="lg:col-span-8 space-y-10">
            {/* Galeria de fotografias */}
            <div>
              <div className="relative aspect-[16/10] overflow-hidden border border-[#E8DDCD] bg-[#F4EADC]">
                <SafeImage
                  src={activeImage?.url ?? ''}
                  alt={activeImage?.alt ?? property.title}
                  fallbackTitle={property.title}
                  loading="eager"
                  className="h-full w-full object-cover"
                />

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      aria-label="Foto anterior"
                      className="absolute top-1/2 left-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-[#3B2614]/75 text-[#FFFFFF] transition-colors hover:bg-[#3B2614]"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      aria-label="Próxima foto"
                      className="absolute top-1/2 right-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-[#3B2614]/75 text-[#FFFFFF] transition-colors hover:bg-[#3B2614]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                {property.isDemo && (
                  <span className="pointer-events-none absolute top-4 left-4 bg-[#FCF5EE]/95 px-3 py-1 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#3B2614]">
                    Imóvel ilustrativo
                  </span>
                )}
                <div className="absolute right-4 bottom-3 bg-[#3B2614]/80 px-3 py-1 text-xs text-[#FCF5EE] tabular-nums">
                  {activeImgIndex + 1} / {images.length}
                </div>
              </div>

              {activeImage?.caption && (
                <p className="mt-2.5 text-xs text-[#6B5B4B]">{activeImage.caption}</p>
              )}

              {images.length > 1 && (
                <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-6">
                  {images.map((img, idx) => (
                    <button
                      key={`${img.url}-${idx}`}
                      type="button"
                      onClick={() => setActiveImgIndex(idx)}
                      aria-label={`Selecionar foto ${idx + 1}`}
                      className={`aspect-[4/3] overflow-hidden border transition-all ${
                        idx === activeImgIndex
                          ? 'border-[#C3853A] ring-1 ring-[#C3853A]'
                          : 'border-[#E8DDCD] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SafeImage
                        src={img.url}
                        alt={img.alt}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cabeçalho do imóvel e métricas principais */}
            <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5A4A3C]">
                <span className="font-semibold tracking-[0.12em] uppercase text-[#8F5A22]">
                  {PURPOSE_LABELS[property.purpose]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{CATEGORY_LABELS[property.category]}</span>
                {isLand && property.landPurpose && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{LAND_PURPOSE_LABELS[property.landPurpose]}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Código {property.referenceCode}</span>
              </div>

              <h1 className="mt-3 font-serif text-3xl leading-tight font-medium text-[#3B2614] sm:text-4xl">
                {property.title}
              </h1>

              <p className="mt-2.5 flex items-center gap-1.5 text-sm text-[#5A4A3C]">
                <MapPin className="h-4 w-4 text-[#8F5A22]" aria-hidden="true" />
                <span>
                  {property.neighborhood}, {property.city} — SP
                </span>
              </p>

              {/* Faixa de especificações técnicas */}
              <dl className="mt-7 grid grid-cols-2 gap-4 border-y border-[#F4EADC] py-6 sm:grid-cols-4 tabular-nums">
                <div>
                  <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B5B4B]">
                    <Maximize2 className="h-3.5 w-3.5 text-[#8F5A22]" />
                    <span>Área total</span>
                  </dt>
                  <dd className="mt-1.5 text-base font-semibold text-[#3B2614]">
                    {formatArea(property.areaTotal)}
                  </dd>
                </div>

                {property.areaBuilt && property.areaBuilt !== property.areaTotal && (
                  <div>
                    <dt className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B5B4B]">
                      Área construída
                    </dt>
                    <dd className="mt-1.5 text-base font-semibold text-[#3B2614]">
                      {formatArea(property.areaBuilt)}
                    </dd>
                  </div>
                )}

                {isLand ? (
                  <>
                    {property.frontageMeters && (
                      <div>
                        <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B5B4B]">
                          <Compass className="h-3.5 w-3.5 text-[#8F5A22]" />
                          <span>Testada</span>
                        </dt>
                        <dd className="mt-1.5 text-base font-semibold text-[#3B2614]">
                          {property.frontageMeters} metros
                        </dd>
                      </div>
                    )}
                    {property.landPurpose && (
                      <div>
                        <dt className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B5B4B]">
                          Finalidade
                        </dt>
                        <dd className="mt-1.5 text-base font-semibold text-[#3B2614]">
                          {LAND_PURPOSE_LABELS[property.landPurpose]}
                        </dd>
                      </div>
                    )}
                  </>
                ) : isCommercial ? (
                  <>
                    {property.commercialRooms !== undefined && (
                      <div>
                        <dt className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B5B4B]">
                          Ambientes
                        </dt>
                        <dd className="mt-1.5 text-base font-semibold text-[#3B2614]">
                          {property.commercialRooms}
                        </dd>
                      </div>
                    )}
                    {property.bathrooms !== undefined && (
                      <div>
                        <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B5B4B]">
                          <Bath className="h-3.5 w-3.5 text-[#8F5A22]" />
                          <span>Banheiros</span>
                        </dt>
                        <dd className="mt-1.5 text-base font-semibold text-[#3B2614]">
                          {property.bathrooms}
                        </dd>
                      </div>
                    )}
                    {property.parkingSpaces !== undefined && (
                      <div>
                        <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B5B4B]">
                          <Car className="h-3.5 w-3.5 text-[#8F5A22]" />
                          <span>Vagas</span>
                        </dt>
                        <dd className="mt-1.5 text-base font-semibold text-[#3B2614]">
                          {property.parkingSpaces}
                        </dd>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {property.bedrooms !== undefined && (
                      <div>
                        <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B5B4B]">
                          <BedDouble className="h-3.5 w-3.5 text-[#8F5A22]" />
                          <span>Dormitórios</span>
                        </dt>
                        <dd className="mt-1.5 text-base font-semibold text-[#3B2614]">
                          {property.bedrooms}
                          {property.suites ? ` (${property.suites} suíte)` : ''}
                        </dd>
                      </div>
                    )}
                    {property.bathrooms !== undefined && (
                      <div>
                        <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B5B4B]">
                          <Bath className="h-3.5 w-3.5 text-[#8F5A22]" />
                          <span>Banheiros</span>
                        </dt>
                        <dd className="mt-1.5 text-base font-semibold text-[#3B2614]">
                          {property.bathrooms}
                        </dd>
                      </div>
                    )}
                    {property.parkingSpaces !== undefined && (
                      <div>
                        <dt className="flex items-center gap-1.5 text-[11px] font-medium tracking-[0.1em] uppercase text-[#6B5B4B]">
                          <Car className="h-3.5 w-3.5 text-[#8F5A22]" />
                          <span>Vagas</span>
                        </dt>
                        <dd className="mt-1.5 text-base font-semibold text-[#3B2614]">
                          {property.parkingSpaces}
                        </dd>
                      </div>
                    )}
                  </>
                )}
              </dl>

              {/* Descrição detalhada */}
              <div className="mt-7">
                <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
                  Descrição do imóvel
                </h2>
                <p className="mt-3 text-sm leading-[1.75] text-[#5A4A3C]">
                  {property.description}
                </p>

                {isLand && (property.topography || property.zoningNote) && (
                  <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#F4EADC] pt-5 sm:grid-cols-2">
                    {property.topography && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#3B2614]">
                          Topografia
                        </p>
                        <p className="mt-1 text-sm text-[#5A4A3C]">{property.topography}</p>
                      </div>
                    )}
                    {property.zoningNote && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#3B2614]">
                          Zoneamento / Uso
                        </p>
                        <p className="mt-1 text-sm text-[#5A4A3C]">{property.zoningNote}</p>
                      </div>
                    )}
                  </div>
                )}

                {isCommercial && property.ceilingHeight && (
                  <div className="mt-5 border-t border-[#F4EADC] pt-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#3B2614]">
                      Pé-direito
                    </p>
                    <p className="mt-1 text-sm text-[#5A4A3C]">{property.ceilingHeight}</p>
                  </div>
                )}
              </div>

              {/* Características */}
              <div className="mt-8 border-t border-[#F4EADC] pt-7">
                <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
                  Características e diferenciais
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {property.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-[#5A4A3C]">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#C3853A]"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Localização aproximada ou autorizada + informações comerciais */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
                  Localização e entorno
                </h2>
                <p className="mt-2 text-sm font-medium text-[#3B2614]">
                  {property.neighborhood}, {property.city} — SP
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#5A4A3C]">
                  {property.regionNote}
                </p>
                <p className="mt-4 border-t border-[#F4EADC] pt-3 text-xs leading-relaxed text-[#6B5B4B]">
                  {property.locationDisclosure}
                </p>
              </div>

              <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
                  Informações comerciais
                </h2>
                <dl className="mt-4 space-y-2.5 text-sm tabular-nums">
                  <div className="flex items-center justify-between border-b border-[#F4EADC] pb-2">
                    <dt className="text-[#5A4A3C]">Código de referência</dt>
                    <dd className="font-semibold text-[#3B2614]">{property.referenceCode}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#F4EADC] pb-2">
                    <dt className="text-[#5A4A3C]">Finalidade</dt>
                    <dd className="font-medium text-[#3B2614]">
                      {PURPOSE_LABELS[property.purpose]}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#F4EADC] pb-2">
                    <dt className="text-[#5A4A3C]">Valor informado</dt>
                    <dd className="font-semibold text-[#3B2614]">
                      {formatCurrencyBRL(property.price)}
                      {property.priceLabel ? ` ${property.priceLabel}` : ''}
                    </dd>
                  </div>
                  {property.condominiumFee && (
                    <div className="flex items-center justify-between border-b border-[#F4EADC] pb-2">
                      <dt className="text-[#5A4A3C]">Condomínio (estimativa)</dt>
                      <dd className="font-medium text-[#3B2614]">
                        {formatCurrencyBRL(property.condominiumFee)} / mês
                      </dd>
                    </div>
                  )}
                </dl>

                <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-[#6B5B4B]">
                  {property.commercialNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Simulador de financiamento integrado ao valor exato deste imóvel */}
            <PropertyFinancingWidget property={property} />
          </div>

          {/* Barra lateral fixa: Valor, CTA WhatsApp e Formulário de interesse/visita */}
          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              {/* Cartão de valor e ações diretas */}
              <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-6 sm:p-7">
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F5A22]">
                  {PURPOSE_LABELS[property.purpose]} · Ref. {property.referenceCode}
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-sans text-3xl font-semibold tracking-tight text-[#3B2614] tabular-nums">
                    {formatCurrencyBRL(property.price)}
                  </span>
                  {property.priceLabel && (
                    <span className="text-sm text-[#5A4A3C]">{property.priceLabel}</span>
                  )}
                </div>

                <div className="mt-6 space-y-3">
                  <button
                    type="button"
                    onClick={() => handleDirectWhatsApp('visita')}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#3B2614] px-5 py-3 text-xs font-semibold tracking-[0.1em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626]"
                  >
                    <Calendar className="h-4 w-4 text-[#EBC79A]" />
                    <span>Solicitar visita</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDirectWhatsApp('atendimento')}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#C3853A] bg-[#FCF5EE] px-5 py-3 text-xs font-semibold tracking-[0.1em] uppercase text-[#3B2614] transition-colors hover:bg-[#EBC79A]/40"
                  >
                    <MessageCircle className="h-4 w-4 text-[#8F5A22]" />
                    <span>Atendimento via WhatsApp</span>
                  </button>
                </div>
              </div>

              {/* Formulário de interesse */}
              <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-6 sm:p-7">
                <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
                  Tenho interesse neste imóvel
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5A4A3C]">
                  Preencha seus dados para receber informações ou solicitar visita acompanhada.
                </p>

                {formSubmitted ? (
                  <div className="mt-5 space-y-4 border border-[#E8DDCD] bg-[#FCF5EE] p-5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#3B2614]">
                      <Check className="h-4 w-4 text-[#8F5A22]" />
                      <span>Solicitação registrada com sucesso</span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#5A4A3C]">
                      Recebemos seu contato referente ao imóvel {property.referenceCode} no sistema
                      da Novo Solo. Se desejar agilizar ainda mais, você também pode abrir
                      conversa pelo WhatsApp abaixo.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        openWhatsApp({
                          subject: `Solicitação — ${property.referenceCode}`,
                          referenceCode: property.referenceCode,
                          message: buildLeadMessage(),
                        })
                      }
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#3B2614] px-4 py-2.5 text-xs font-semibold tracking-[0.1em] uppercase text-[#FFFFFF] hover:bg-[#4A3626]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#EBC79A]" />
                      <span>Encaminhar pelo WhatsApp</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleLeadSubmit} className="mt-5 space-y-4" noValidate>
                    <div className="grid grid-cols-2 border border-[#E8DDCD] bg-[#FCF5EE] p-1">
                      <button
                        type="button"
                        onClick={() => setRequestType('visita')}
                        className={`py-2 text-xs font-medium transition-colors ${
                          requestType === 'visita'
                            ? 'bg-[#3B2614] text-[#FFFFFF]'
                            : 'text-[#5A4A3C] hover:text-[#3B2614]'
                        }`}
                      >
                        Agendar visita
                      </button>
                      <button
                        type="button"
                        onClick={() => setRequestType('informacoes')}
                        className={`py-2 text-xs font-medium transition-colors ${
                          requestType === 'informacoes'
                            ? 'bg-[#3B2614] text-[#FFFFFF]'
                            : 'text-[#5A4A3C] hover:text-[#3B2614]'
                        }`}
                      >
                        Mais informações
                      </button>
                    </div>

                    <div>
                      <label htmlFor="lead-name" className="block text-xs font-medium text-[#3B2614]">
                        Nome completo *
                      </label>
                      <input
                        id="lead-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Seu nome"
                        className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div>
                      <label htmlFor="lead-phone" className="block text-xs font-medium text-[#3B2614]">
                        Telefone / WhatsApp *
                      </label>
                      <input
                        id="lead-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(11) 90000-0000"
                        className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div>
                      <label htmlFor="lead-email" className="block text-xs font-medium text-[#3B2614]">
                        E-mail (opcional)
                      </label>
                      <input
                        id="lead-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seuemail@exemplo.com"
                        className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    {requestType === 'visita' && (
                      <div>
                        <label htmlFor="lead-period" className="block text-xs font-medium text-[#3B2614]">
                          Período preferencial para visita
                        </label>
                        <select
                          id="lead-period"
                          value={preferredPeriod}
                          onChange={(e) => setPreferredPeriod(e.target.value)}
                          className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                        >
                          <option value="Manhã">Manhã</option>
                          <option value="Tarde">Tarde</option>
                          <option value="Finais de semana">Finais de semana</option>
                          <option value="A combinar">A combinar</option>
                        </select>
                      </div>
                    )}

                    <div>
                      <label htmlFor="lead-notes" className="block text-xs font-medium text-[#3B2614]">
                        Observações (opcional)
                      </label>
                      <textarea
                        id="lead-notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Dúvidas ou melhor horário para retorno"
                        className="mt-1 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 py-2 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#5A4A3C]">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#8F5A22]"
                      />
                      <span>
                        Estou ciente da{' '}
                        <AppLink to="/privacidade" className="underline text-[#3B2614]">
                          Política de Privacidade
                        </AppLink>{' '}
                        e autorizo o contato da Novo Solo sobre este imóvel.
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
                      className="flex min-h-[46px] w-full items-center justify-center bg-[#C3853A] px-5 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#3B2614] transition-colors hover:bg-[#B07634] disabled:opacity-60"
                    >
                      {submitting
                        ? 'Enviando...'
                        : requestType === 'visita'
                        ? 'Enviar pedido de visita'
                        : 'Enviar interesse'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Sugestões de imóveis semelhantes */}
        {similar.length > 0 && (
          <section className="mt-20 border-t border-[#E8DDCD] pt-14">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
                  Outras opções
                </p>
                <h2 className="mt-1 font-serif text-3xl font-medium text-[#3B2614]">
                  Imóveis semelhantes na região
                </h2>
              </div>
              <AppLink
                to="/imoveis"
                className="text-xs font-semibold tracking-[0.12em] uppercase text-[#3B2614] underline underline-offset-4 hover:text-[#8F5A22]"
              >
                Ver todo o catálogo
              </AppLink>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {similar.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
