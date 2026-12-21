import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Calculator, MapPin, MessageCircle } from 'lucide-react';
import { PropertyCard } from '../components/PropertyCard';
import { siteConfig } from '../config/siteConfig';
import { AppLink } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { REGIONAL_CITIES } from '../data/regions';
import { propertyRepository } from '../services/propertyRepository';
import { PropertyListing } from '../types/property';

interface CityGuidePageProps {
  citySlug: string;
}

export function CityGuidePage({ citySlug }: CityGuidePageProps) {
  const { openWhatsApp } = useWhatsApp();
  const cityInfo = REGIONAL_CITIES.find((c) => c.slug === citySlug);

  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>('todos');
  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedNeighborhood('todos');
  }, [citySlug]);

  useEffect(() => {
    if (!cityInfo) return;
    let active = true;
    setLoading(true);

    propertyRepository
      .queryProperties({
        city: cityInfo.name,
        neighborhood: selectedNeighborhood,
      })
      .then((items) => {
        if (active) {
          setProperties(items);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [cityInfo, selectedNeighborhood]);

  if (!cityInfo) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
          Localidade não encontrada
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium text-[#222222]">
          Guia regional indisponível
        </h1>
        <div className="mt-8">
          <AppLink
            to="/imoveis"
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#222222] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Ver todos os imóveis</span>
          </AppLink>
        </div>
      </div>
    );
  }

  const otherCities = REGIONAL_CITIES.filter((c) => c.slug !== cityInfo.slug);

  return (
    <div className="bg-[#FAF6EF] pb-20">
      {/* Cabeçalho editorial regional */}
      <section className="border-b border-[#E6DFD3] bg-[#FFFFFF] py-14 lg:py-18">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Presença Regional · {cityInfo.microregion} · {cityInfo.state}
                </span>
              </div>
              <h1 className="mt-3 font-serif text-4xl leading-tight font-medium text-[#222222] sm:text-5xl">
                Imóveis em {cityInfo.name}
              </h1>
              <p className="mt-2 font-serif text-xl italic text-[#6E675F]">{cityInfo.headline}</p>
              <p className="mt-4 max-w-2xl text-sm leading-[1.8] text-[#4A4844] sm:text-base">
                {cityInfo.description}
              </p>

              {/* Pontos de destaque urbanos sem pílulas */}
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#F2ECE1] pt-5 text-xs text-[#4A4844]">
                {cityInfo.highlights.map((item, idx) => (
                  <span key={item} className="inline-flex items-center gap-4">
                    <span className="font-medium text-[#222222]">{item}</span>
                    {idx < cityInfo.highlights.length - 1 && (
                      <span aria-hidden="true" className="text-[#C9A03B]">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              <button
                type="button"
                onClick={() =>
                  openWhatsApp({
                    subject: `Atendimento regional — ${cityInfo.name}`,
                    message: `Olá, CLC Imobiliária! Tenho interesse em imóveis na região de ${cityInfo.name} — SP e gostaria de conversar com um consultor local.`,
                  })
                }
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#222222] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:bg-[#3A3835] lg:w-auto whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 text-[#E5CCA0]" />
                <span>Atendimento em {cityInfo.name}</span>
              </button>

              <AppLink
                to="/minha-casa-minha-vida"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#222222] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#222222] transition-colors hover:bg-[#FAF6EF] lg:w-auto whitespace-nowrap"
              >
                <Calculator className="h-3.5 w-3.5 text-[#A6822A]" />
                <span>Simular financiamento</span>
              </AppLink>
            </div>
          </div>
        </div>
      </section>

      {/* Filtro interativo por bairros da cidade + Listagem */}
      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
        <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A6822A]">
                Explorar por bairro em {cityInfo.name}
              </p>
              <p className="mt-1 text-xs text-[#6E675F]">
                Selecione um bairro para filtrar rapidamente os registros disponíveis.
              </p>
            </div>
            <AppLink
              to={`/imoveis?cidade=${encodeURIComponent(cityInfo.name)}`}
              className="text-xs font-semibold uppercase tracking-[0.1em] text-[#222222] underline decoration-[#C9A03B] underline-offset-4 hover:text-[#A6822A] whitespace-nowrap"
            >
              Abrir filtros avançados
            </AppLink>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Bairros da cidade">
            <button
              type="button"
              role="tab"
              aria-selected={selectedNeighborhood === 'todos'}
              onClick={() => setSelectedNeighborhood('todos')}
              className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedNeighborhood === 'todos'
                  ? 'bg-[#222222] text-[#FFFFFF]'
                  : 'border border-[#E6DFD3] bg-[#FAF6EF] text-[#4A4844] hover:text-[#222222]'
              }`}
            >
              Todos os bairros
            </button>
            {cityInfo.neighborhoods.map((nb) => (
              <button
                key={nb}
                type="button"
                role="tab"
                aria-selected={selectedNeighborhood === nb}
                onClick={() => setSelectedNeighborhood(nb)}
                className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedNeighborhood === nb
                    ? 'bg-[#222222] text-[#FFFFFF]'
                    : 'border border-[#E6DFD3] bg-[#FAF6EF] text-[#4A4844] hover:text-[#222222]'
                }`}
              >
                {nb}
              </button>
            ))}
          </div>
        </div>

        {siteConfig.data.isDemoMode && (
          <p className="mt-4 text-xs text-[#6E675F]">
            Exibindo registros demonstrativos para {cityInfo.name}. Novos imóveis oficiais serão
            incorporados continuamente ao catálogo regional.
          </p>
        )}

        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-96 animate-pulse border border-[#E6DFD3] bg-[#FFFFFF]" />
              ))}
            </div>
          ) : properties.length > 0 ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="border border-[#E6DFD3] bg-[#FFFFFF] px-6 py-12 text-center">
              <h2 className="font-serif text-2xl font-medium text-[#222222]">
                Sem registros no bairro {selectedNeighborhood} no momento
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#4A4844]">
                Veja todos os imóveis em {cityInfo.name} ou peça à equipe CLC para avisar quando
                surgir uma oportunidade neste bairro.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedNeighborhood('todos')}
                  className="inline-flex min-h-[44px] items-center border border-[#222222] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#222222] hover:bg-[#FAF6EF]"
                >
                  Ver toda {cityInfo.name}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openWhatsApp({
                      subject: `Alerta de oportunidade — ${selectedNeighborhood}, ${cityInfo.name}`,
                      message: `Olá, CLC Imobiliária! Tenho interesse em imóveis no bairro ${selectedNeighborhood}, em ${cityInfo.name} — SP. Podem me avisar sobre opções disponíveis?`,
                    })
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#222222] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#3A3835]"
                >
                  <MessageCircle className="h-4 w-4 text-[#E5CCA0]" />
                  <span>Solicitar busca neste bairro</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Outras cidades atendidas pela CLC */}
        <section className="mt-16 border-t border-[#E6DFD3] pt-12">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A6822A]">
            Continue explorando a região
          </p>
          <h2 className="mt-1 font-serif text-3xl font-medium text-[#222222]">
            Outras cidades atendidas pela CLC Imobiliária
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {otherCities.map((city) => (
              <AppLink
                key={city.slug}
                to={`/regiao/${city.slug}`}
                className="group border border-[#E6DFD3] bg-[#FFFFFF] p-6 transition-colors hover:border-[#C9A03B]"
              >
                <p className="text-xs text-[#A6822A]">{city.microregion}</p>
                <h3 className="mt-1.5 font-serif text-2xl font-medium text-[#222222] group-hover:text-[#A6822A]">
                  {city.name}, {city.state}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A4844]">{city.headline}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#222222] group-hover:text-[#A6822A]">
                  <span>Explorar cidade</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </AppLink>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
