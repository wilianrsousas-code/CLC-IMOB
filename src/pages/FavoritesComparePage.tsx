import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  MessageCircle,
  Scale,
  Trash2,
  X,
} from 'lucide-react';
import { PropertyCard } from '../components/PropertyCard';
import { SafeImage } from '../components/SafeImage';
import { formatArea, formatCurrencyBRL } from '../config/siteConfig';
import { useFavorites } from '../context/FavoritesContext';
import { AppLink } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import {
  CATEGORY_LABELS,
  propertyRepository,
  PURPOSE_LABELS,
} from '../services/propertyRepository';
import { PropertyListing } from '../types/property';

export function FavoritesComparePage() {
  const {
    favoriteIds,
    compareIds,
    toggleCompare,
    clearFavorites,
    clearCompare,
  } = useFavorites();
  const { openWhatsApp } = useWhatsApp();

  const [allProperties, setAllProperties] = useState<PropertyListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    propertyRepository.getAllProperties().then((items) => {
      if (active) {
        setAllProperties(items);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const favoriteProperties = allProperties.filter((p) => favoriteIds.includes(p.id));
  const comparedProperties = allProperties.filter((p) => compareIds.includes(p.id));

  const handleSendComparisonWhatsApp = () => {
    const listText = comparedProperties
      .map(
        (p, i) =>
          `${i + 1}. ${p.title} (${p.neighborhood}, ${p.city}) — Ref. ${p.referenceCode} — ${formatCurrencyBRL(
            p.price
          )}${p.priceLabel ? ` ${p.priceLabel}` : ''}`
      )
      .join('\n');

    openWhatsApp({
      subject: 'Comparativo de imóveis — Novo Solo',
      message: `Olá, Novo Solo! Estou comparando estas opções no site e gostaria de ajuda para escolher a melhor alternativa:\n${listText}`,
    });
  };

  return (
    <div className="bg-[#FCF5EE] pb-20">
      <section className="border-b border-[#E8DDCD] bg-[#FFFFFF] py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
                Sua seleção personalizada
              </p>
              <h1 className="mt-2 font-serif text-3xl leading-tight font-medium text-[#3B2614] sm:text-5xl">
                Favoritos e Comparador de Imóveis
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#5A4A3C]">
                Salve os imóveis que mais chamaram atenção neste dispositivo e compare até 3
                opções lado a lado antes de agendar suas visitas.
              </p>
            </div>

            <AppLink
              to="/imoveis"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#3B2614] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#3B2614] transition-colors hover:bg-[#FCF5EE] whitespace-nowrap self-start md:self-auto"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Explorar catálogo</span>
            </AppLink>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10 space-y-16">
        {/* 1. TABELA DE COMPARAÇÃO LADO A LADO */}
        <section aria-label="Comparador lado a lado">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8DDCD] pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8F5A22]">
                <Scale className="h-4 w-4 text-[#8F5A22]" aria-hidden="true" />
                <span>Comparador ({comparedProperties.length}/3)</span>
              </div>
              <h2 className="mt-1 font-serif text-3xl font-medium text-[#3B2614]">
                Análise lado a lado
              </h2>
            </div>

            {comparedProperties.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSendComparisonWhatsApp}
                  className="inline-flex min-h-[42px] items-center gap-2 bg-[#3B2614] px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#4A3626] whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4 text-[#EBC79A]" />
                  <span>Discutir seleção no WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={clearCompare}
                  className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#E8DDCD] bg-[#FFFFFF] px-4 py-2 text-xs font-medium text-[#5A4A3C] hover:border-[#3B2614] hover:text-[#3B2614]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Limpar comparador</span>
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="mt-6 h-64 animate-pulse border border-[#E8DDCD] bg-[#FFFFFF]" />
          ) : comparedProperties.length === 0 ? (
            <div className="mt-6 border border-[#E8DDCD] bg-[#FFFFFF] px-6 py-12 text-center">
              <p className="font-serif text-2xl font-medium text-[#3B2614]">
                Nenhum imóvel selecionado para comparação
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5A4A3C]">
                Clique em <strong>Comparar</strong> em até 3 imóveis do catálogo para analisar
                valor, preço por m², metragem e localização lado a lado.
              </p>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto border border-[#E8DDCD] bg-[#FFFFFF]">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8DDCD] bg-[#FCF5EE]/60">
                    <th className="w-44 p-5 align-top text-xs font-semibold uppercase tracking-[0.12em] text-[#6B5B4B]">
                      Critério
                    </th>
                    {comparedProperties.map((prop) => (
                      <th key={prop.id} className="p-5 align-top font-normal">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8F5A22] tabular-nums">
                            Ref. {prop.referenceCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleCompare(prop.id)}
                            aria-label={`Remover ${prop.title} da comparação`}
                            className="flex h-7 w-7 items-center justify-center border border-[#E8DDCD] text-[#5A4A3C] hover:border-[#3B2614] hover:text-[#3B2614]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <AppLink
                          to={`/imovel/${prop.slug}`}
                          className="mt-2 block aspect-[16/10] overflow-hidden bg-[#F4EADC]"
                        >
                          <SafeImage
                            src={prop.images[0]?.url ?? ''}
                            alt={prop.images[0]?.alt ?? prop.title}
                            variant="thumb"
                            className="h-full w-full object-cover"
                          />
                        </AppLink>
                        <AppLink
                          to={`/imovel/${prop.slug}`}
                          className="mt-3 block font-serif text-xl font-medium leading-snug text-[#3B2614] hover:text-[#8F5A22]"
                        >
                          {prop.title}
                        </AppLink>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4EADC] tabular-nums">
                  <tr>
                    <td className="p-4 text-xs font-medium uppercase tracking-[0.08em] text-[#6B5B4B]">
                      Finalidade / Tipo
                    </td>
                    {comparedProperties.map((p) => (
                      <td key={p.id} className="p-4 text-[#3B2614]">
                        {PURPOSE_LABELS[p.purpose]} · {CATEGORY_LABELS[p.category]}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-medium uppercase tracking-[0.08em] text-[#6B5B4B]">
                      Valor
                    </td>
                    {comparedProperties.map((p) => (
                      <td key={p.id} className="p-4 text-base font-semibold text-[#3B2614]">
                        {formatCurrencyBRL(p.price)}
                        {p.priceLabel ? ` ${p.priceLabel}` : ''}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-medium uppercase tracking-[0.08em] text-[#6B5B4B]">
                      Valor por m²
                    </td>
                    {comparedProperties.map((p) => (
                      <td key={p.id} className="p-4 text-[#5A4A3C]">
                        {p.price && p.areaTotal > 0
                          ? `${formatCurrencyBRL(Math.round(p.price / p.areaTotal))} / m²`
                          : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-medium uppercase tracking-[0.08em] text-[#6B5B4B]">
                      Localização
                    </td>
                    {comparedProperties.map((p) => (
                      <td key={p.id} className="p-4 text-[#3B2614]">
                        {p.neighborhood}, {p.city} — SP
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-medium uppercase tracking-[0.08em] text-[#6B5B4B]">
                      Área total
                    </td>
                    {comparedProperties.map((p) => (
                      <td key={p.id} className="p-4 text-[#3B2614]">
                        {formatArea(p.areaTotal)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-medium uppercase tracking-[0.08em] text-[#6B5B4B]">
                      Dormitórios / Ambientes
                    </td>
                    {comparedProperties.map((p) => (
                      <td key={p.id} className="p-4 text-[#5A4A3C]">
                        {p.category === 'terreno'
                          ? p.frontageMeters
                            ? `${p.frontageMeters} m de frente`
                            : 'Terreno'
                          : p.category === 'comercial'
                          ? p.commercialRooms
                            ? `${p.commercialRooms} ambientes`
                            : 'Comercial'
                          : p.bedrooms !== undefined
                          ? `${p.bedrooms} dorms.${p.suites ? ` (${p.suites} suíte)` : ''}`
                          : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-medium uppercase tracking-[0.08em] text-[#6B5B4B]">
                      Banheiros / Vagas
                    </td>
                    {comparedProperties.map((p) => (
                      <td key={p.id} className="p-4 text-[#5A4A3C]">
                        {p.category === 'terreno'
                          ? 'Não aplicável'
                          : `${p.bathrooms ?? 0} banh. · ${p.parkingSpaces ?? 0} vagas`}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-xs font-medium uppercase tracking-[0.08em] text-[#6B5B4B]">
                      Ação
                    </td>
                    {comparedProperties.map((p) => (
                      <td key={p.id} className="p-4">
                        <AppLink
                          to={`/imovel/${p.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#3B2614] underline decoration-[#C3853A] underline-offset-4 hover:text-[#8F5A22]"
                        >
                          <span>Abrir ficha</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </AppLink>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 2. LISTA DE IMÓVEIS FAVORITOS */}
        <section aria-label="Imóveis salvos nos favoritos">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8DDCD] pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#8F5A22]">
                <Heart className="h-4 w-4 text-[#8F5A22]" aria-hidden="true" />
                <span>Salvos ({favoriteProperties.length})</span>
              </div>
              <h2 className="mt-1 font-serif text-3xl font-medium text-[#3B2614]">
                Seus imóveis favoritos
              </h2>
            </div>

            {favoriteProperties.length > 0 && (
              <button
                type="button"
                onClick={clearFavorites}
                className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-[#5A4A3C] hover:text-[#3B2614]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Limpar favoritos</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-96 animate-pulse border border-[#E8DDCD] bg-[#FFFFFF]" />
              ))}
            </div>
          ) : favoriteProperties.length === 0 ? (
            <div className="mt-6 border border-[#E8DDCD] bg-[#FFFFFF] px-6 py-12 text-center">
              <p className="font-serif text-2xl font-medium text-[#3B2614]">
                Você ainda não salvou nenhum imóvel
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5A4A3C]">
                Toque no ícone de coração nos cartões de imóveis para montar sua lista pessoal e
                retomar sua pesquisa quando quiser.
              </p>
              <div className="mt-6">
                <AppLink
                  to="/comprar"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#3B2614] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#4A3626]"
                >
                  <span>Explorar imóveis disponíveis</span>
                  <ArrowRight className="h-4 w-4 text-[#EBC79A]" />
                </AppLink>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {favoriteProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
