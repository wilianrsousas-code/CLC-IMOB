import { useState } from 'react';
import {
  ArrowRight,
  Bath,
  BedDouble,
  Car,
  Compass,
  Heart,
  Maximize2,
  MessageCircle,
  Scale,
} from 'lucide-react';
import { formatArea, formatCurrencyBRL } from '../config/siteConfig';
import { useFavorites } from '../context/FavoritesContext';
import { AppLink } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import {
  CATEGORY_LABELS,
  LAND_PURPOSE_LABELS,
  PURPOSE_LABELS,
} from '../services/propertyRepository';
import { PropertyListing } from '../types/property';
import { SafeImage } from './SafeImage';

interface PropertyCardProps {
  property: PropertyListing;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const { openWhatsApp } = useWhatsApp();
  const { isFavorite, isCompared, toggleFavorite, toggleCompare } = useFavorites();
  const [compareLimitHint, setCompareLimitHint] = useState(false);

  const saved = isFavorite(property.id);
  const compared = isCompared(property.id);
  const isLand = property.category === 'terreno';
  const isCommercial = property.category === 'comercial';

  // Diferenciação visual arquitetônica limpa (sem pílulas ou caixas pesadas)
  const purposeAccentClass =
    property.purpose === 'lancamento'
      ? 'border-t-2 border-t-[#C3853A]'
      : property.purpose === 'locacao'
      ? 'border-t-2 border-t-[#7A6A53]'
      : 'border-t-2 border-t-[#3B2614]';

  const purposeTextClass =
    property.purpose === 'lancamento'
      ? 'text-[#8F5A22]'
      : property.purpose === 'locacao'
      ? 'text-[#6C5D48]'
      : 'text-[#3B2614]';

  const handleInquiry = () => {
    openWhatsApp({
      subject: `Interesse — ${property.referenceCode}`,
      referenceCode: property.referenceCode,
      message: `Olá, Novo Solo! Gostaria de mais informações sobre o imóvel "${property.title}" (${property.neighborhood}, ${property.city}) — Código de referência: ${property.referenceCode}.`,
    });
  };

  const handleToggleCompare = () => {
    const res = toggleCompare(property.id);
    if (res.limitReached) {
      setCompareLimitHint(true);
      setTimeout(() => setCompareLimitHint(false), 2600);
    }
  };

  return (
    <article
      className={`group flex flex-col border border-[#E8DDCD] ${purposeAccentClass} bg-[#FFFFFF] transition-colors duration-200 hover:border-[#C3853A]/70`}
    >
      {/* Fotografia principal 4:3 + botões discretos de favoritar e comparar */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F4EADC]">
        <AppLink
          to={`/imovel/${property.slug}`}
          className="block h-full w-full"
          aria-label={`Ver detalhes de ${property.title}`}
        >
          <SafeImage
            src={property.images[0]?.url ?? ''}
            alt={property.images[0]?.alt ?? property.title}
            fallbackTitle={property.title}
            variant="thumb"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </AppLink>

        {property.isDemo && (
          <span className="pointer-events-none absolute top-3 left-3 z-10 bg-[#FCF5EE]/95 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase text-[#3B2614]">
            Imóvel ilustrativo
          </span>
        )}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleCompare}
            aria-pressed={compared}
            aria-label={compared ? 'Remover da comparação' : 'Comparar imóvel'}
            title={compared ? 'No comparador' : 'Comparar imóvel (até 3)'}
            className={`flex h-9 w-9 items-center justify-center border transition-colors ${
              compared
                ? 'border-[#C3853A] bg-[#3B2614] text-[#EBC79A]'
                : 'border-[#FFFFFF]/40 bg-[#3B2614]/65 text-[#FFFFFF] hover:bg-[#3B2614]'
            }`}
          >
            <Scale className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleFavorite(property.id)}
            aria-pressed={saved}
            aria-label={saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
            title={saved ? 'Salvo nos favoritos' : 'Salvar nos favoritos'}
            className={`flex h-9 w-9 items-center justify-center border transition-colors ${
              saved
                ? 'border-[#C3853A] bg-[#C3853A] text-[#3B2614]'
                : 'border-[#FFFFFF]/40 bg-[#3B2614]/65 text-[#FFFFFF] hover:bg-[#3B2614]'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {compareLimitHint && (
          <div className="absolute top-14 right-3 z-10 bg-[#3B2614]/90 px-3 py-1.5 text-[11px] text-[#FCF5EE]">
            Limite de 3 imóveis no comparador
          </div>
        )}

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#3B2614]/45 to-transparent"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute right-4 bottom-3 left-4 flex items-center justify-between text-[11px] font-medium tracking-[0.12em] uppercase text-[#FFFFFF]">
          <span>{PURPOSE_LABELS[property.purpose]}</span>
          <span className="tabular-nums opacity-90">Ref. {property.referenceCode}</span>
        </div>
      </div>

      {/* Corpo editorial com espaçamento equilibrado */}
      <div className="flex flex-1 flex-col p-6">
        {/* Metadados limpos sem pílulas */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A4A3C]">
          <span className={`font-semibold tracking-[0.06em] uppercase ${purposeTextClass}`}>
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
          {property.isDemo && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#6B5B4B]">Imóvel ilustrativo</span>
            </>
          )}
        </div>

        <h3 className="mt-2.5 font-serif text-[23px] leading-[1.22] font-medium text-[#3B2614] transition-colors group-hover:text-[#8F5A22]">
          <AppLink to={`/imovel/${property.slug}`}>{property.title}</AppLink>
        </h3>

        <p className="mt-2 text-xs font-medium text-[#5A4A3C]">
          {property.neighborhood}, {property.city} — SP
        </p>

        {/* Valor */}
        <div className="mt-4 flex items-baseline gap-1.5 border-y border-[#F4EADC] py-3.5">
          <span className="font-sans text-lg font-semibold tracking-tight text-[#3B2614] tabular-nums">
            {formatCurrencyBRL(property.price)}
          </span>
          {property.priceLabel && (
            <span className="text-xs font-medium text-[#5A4A3C]">{property.priceLabel}</span>
          )}
          {property.purpose === 'lancamento' && property.price && (
            <span className="text-xs text-[#5A4A3C]">a partir de</span>
          )}
        </div>

        {/* Atributos adaptados por categoria (sem dormitórios/banheiros para terrenos) */}
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-[#5A4A3C] tabular-nums sm:flex sm:flex-wrap sm:items-center sm:gap-x-5">
          <div className="flex items-center gap-1.5">
            <Maximize2 className="h-3.5 w-3.5 text-[#8F5A22]" aria-hidden="true" />
            <dt className="sr-only">Área</dt>
            <dd>{formatArea(property.areaTotal)}</dd>
          </div>

          {isLand ? (
            <>
              {property.frontageMeters && (
                <div className="flex items-center gap-1.5">
                  <Compass className="h-3.5 w-3.5 text-[#8F5A22]" aria-hidden="true" />
                  <dt className="sr-only">Testada</dt>
                  <dd>{property.frontageMeters} m de frente</dd>
                </div>
              )}
              {property.landPurpose && (
                <div>
                  <dt className="sr-only">Uso</dt>
                  <dd>{LAND_PURPOSE_LABELS[property.landPurpose]}</dd>
                </div>
              )}
            </>
          ) : isCommercial ? (
            <>
              {property.commercialRooms !== undefined && (
                <div>
                  <dt className="sr-only">Ambientes</dt>
                  <dd>
                    {property.commercialRooms}{' '}
                    {property.commercialRooms === 1 ? 'ambiente' : 'ambientes'}
                  </dd>
                </div>
              )}
              {property.bathrooms !== undefined && (
                <div className="flex items-center gap-1.5">
                  <Bath className="h-3.5 w-3.5 text-[#8F5A22]" aria-hidden="true" />
                  <dt className="sr-only">Banheiros</dt>
                  <dd>
                    {property.bathrooms} {property.bathrooms === 1 ? 'banheiro' : 'banheiros'}
                  </dd>
                </div>
              )}
              {property.parkingSpaces !== undefined && property.parkingSpaces > 0 && (
                <div className="flex items-center gap-1.5">
                  <Car className="h-3.5 w-3.5 text-[#8F5A22]" aria-hidden="true" />
                  <dt className="sr-only">Vagas</dt>
                  <dd>
                    {property.parkingSpaces} {property.parkingSpaces === 1 ? 'vaga' : 'vagas'}
                  </dd>
                </div>
              )}
            </>
          ) : (
            <>
              {property.bedrooms !== undefined && (
                <div className="flex items-center gap-1.5">
                  <BedDouble className="h-3.5 w-3.5 text-[#8F5A22]" aria-hidden="true" />
                  <dt className="sr-only">Dormitórios</dt>
                  <dd>
                    {property.bedrooms} {property.bedrooms === 1 ? 'dorm.' : 'dorms.'}
                  </dd>
                </div>
              )}
              {property.bathrooms !== undefined && (
                <div className="flex items-center gap-1.5">
                  <Bath className="h-3.5 w-3.5 text-[#8F5A22]" aria-hidden="true" />
                  <dt className="sr-only">Banheiros</dt>
                  <dd>
                    {property.bathrooms} {property.bathrooms === 1 ? 'banh.' : 'banhs.'}
                  </dd>
                </div>
              )}
              {property.parkingSpaces !== undefined && property.parkingSpaces > 0 && (
                <div className="flex items-center gap-1.5">
                  <Car className="h-3.5 w-3.5 text-[#8F5A22]" aria-hidden="true" />
                  <dt className="sr-only">Vagas</dt>
                  <dd>
                    {property.parkingSpaces} {property.parkingSpaces === 1 ? 'vaga' : 'vagas'}
                  </dd>
                </div>
              )}
            </>
          )}
        </dl>

        {/* Ações do cartão */}
        <div className="mt-6 flex items-center gap-3 pt-2">
          <AppLink
            to={`/imovel/${property.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-2 bg-[#3B2614] px-4 py-2.5 text-xs font-medium tracking-[0.08em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626] whitespace-nowrap"
          >
            <span>Detalhes</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </AppLink>
          <button
            type="button"
            onClick={handleInquiry}
            className="inline-flex items-center justify-center gap-1.5 border border-[#C3853A] px-3.5 py-2.5 text-xs font-medium tracking-[0.06em] uppercase text-[#3B2614] transition-colors hover:bg-[#FCF5EE] whitespace-nowrap"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#8F5A22]" />
            <span>Atendimento</span>
          </button>
        </div>
      </div>
    </article>
  );
}
