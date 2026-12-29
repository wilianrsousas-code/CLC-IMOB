import { useEffect, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { HomeSearchBar } from '../components/HomeSearchBar';
import { PropertyCard } from '../components/PropertyCard';
import { SafeImage } from '../components/SafeImage';
import { AppLink } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { MEDIA_ASSETS } from '../data/demoProperties';
import { REGIONAL_CITIES } from '../data/regions';
import { fetchActiveCampaignsLive } from '../services/firestoreService';
import { propertyRepository } from '../services/propertyRepository';
import { CampaignRecord } from '../types/admin';
import { PropertyListing } from '../types/property';
import { safeExternalUrl, safeInternalPath } from '../utils/safeUrl';

const CATEGORY_CARDS = [
  {
    title: 'Casas',
    subtitle: 'Residências térreas, sobrados e casas em condomínio.',
    to: '/comprar?tipo=casa',
    image: MEDIA_ASSETS.casaContemporanea,
    alt: 'Fachada de casa contemporânea iluminada pelo sol',
  },
  {
    title: 'Apartamentos',
    subtitle: 'Plantas funcionais para morar com praticidade ou investir.',
    to: '/comprar?tipo=apartamento',
    image: MEDIA_ASSETS.apartamentoEditorial,
    alt: 'Sala de estar moderna em apartamento com luz natural',
  },
  {
    title: 'Terrenos',
    subtitle: 'Lotes residenciais, áreas comerciais e loteamentos na região.',
    to: '/terrenos',
    image: MEDIA_ASSETS.terrenoCondominio,
    alt: 'Terreno residencial amplo cercado por vegetação',
  },
  {
    title: 'Imóveis comerciais',
    subtitle: 'Salas, lojas e pontos estratégicos para o seu negócio.',
    to: '/imoveis?tipo=comercial',
    image: MEDIA_ASSETS.imovelComercial,
    alt: 'Edifício comercial contemporâneo com fachada envidraçada',
  },
  {
    title: 'Imóveis para locação',
    subtitle: 'Opções selecionadas para alugar com transparência e proximidade.',
    to: '/alugar',
    image: MEDIA_ASSETS.heroResidence,
    alt: 'Residência acolhedora cercada por jardim',
  },
  {
    title: 'Lançamentos imobiliários',
    subtitle: 'Empreendimentos de construtoras parceiras e novas oportunidades.',
    to: '/lancamentos',
    image: MEDIA_ASSETS.lancamentoEmpreendimento,
    alt: 'Empreendimento residencial moderno cercado por paisagismo',
  },
];

const PILLARS = [
  {
    number: '01',
    title: 'Confiança',
    text: 'Condução clara em cada etapa da jornada imobiliária, com informações verificadas e diálogo aberto.',
  },
  {
    number: '02',
    title: 'Respeito',
    text: 'Escuta ativa para compreender o momento de vida, o orçamento e os planos de cada cliente.',
  },
  {
    number: '03',
    title: 'Profissionalismo',
    text: 'Atendimento organizado, criterioso e comprometido com a segurança comercial das negociações.',
  },
  {
    number: '04',
    title: 'Credibilidade',
    text: 'Relações duradouras construídas sobre responsabilidade local e seriedade no mercado regional.',
  },
];

export function HomePage() {
  const { openWhatsApp } = useWhatsApp();
  const [allProperties, setAllProperties] = useState<PropertyListing[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([propertyRepository.getAllProperties(), fetchActiveCampaignsLive()]).then(
      ([items, activeCampaigns]) => {
        if (active) {
          setAllProperties(items);
          setCampaigns(activeCampaigns);
          setLoading(false);
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const featuredList = allProperties.filter((p) => p.featured);
  const featuredProperties = (featuredList.length > 0 ? featuredList : allProperties).slice(0, 6);
  const isShowingDemoCatalog = allProperties.length > 0 && allProperties.every((p) => p.isDemo);

  const countByCity = (cityName: string) =>
    allProperties.filter((p) => p.city === cityName).length;

  return (
    <div>
      {/* 1. HERO ARQUITETÔNICO + BUSCA INTEGRADA */}
      <section className="relative bg-[#3B2614]">
        <div className="relative min-h-[600px] lg:min-h-[680px] flex flex-col justify-between">
          <div className="absolute inset-0 overflow-hidden">
            <SafeImage
              src={MEDIA_ASSETS.heroResidence}
              alt="Residência arquitetônica contemporânea iluminada pela luz natural da manhã"
              loading="eager"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#26180C]/85 via-[#26180C]/58 to-[#26180C]/30"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#26180C]/75 via-transparent to-[#26180C]/25"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pt-16 pb-10 sm:px-6 lg:px-10 lg:pt-24 lg:pb-14">
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#EBC79A]">
                Franco da Rocha · Caieiras · Francisco Morato · Jundiaí
              </p>
              <h1 className="mt-4 font-serif text-[clamp(2.5rem,4.6vw,4.35rem)] leading-[1.06] font-medium tracking-tight text-[#FFFFFF]">
                Semeando novos lares,
                <br />
                novas histórias.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed font-normal text-[#FCF5EE]/90 sm:text-lg">
                Encontre o imóvel ideal para viver, investir ou começar uma nova etapa da sua
                história.
              </p>

              {/* Botões principais do Hero */}
              <div className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                <AppLink
                  to="/comprar"
                  className="inline-flex min-h-[46px] items-center gap-2 bg-[#C3853A] px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#3B2614] transition-colors hover:bg-[#E0A050] whitespace-nowrap"
                >
                  <span>Quero comprar</span>
                  <ArrowRight className="h-4 w-4" />
                </AppLink>
                <AppLink
                  to="/alugar"
                  className="inline-flex min-h-[46px] items-center gap-2 border border-[#FCF5EE]/65 bg-[#3B2614]/35 px-6 py-3 text-xs font-medium tracking-[0.12em] uppercase text-[#FFFFFF] backdrop-blur-[2px] transition-colors hover:border-[#FFFFFF] hover:bg-[#3B2614]/65 whitespace-nowrap"
                >
                  <span>Quero alugar</span>
                </AppLink>
                <AppLink
                  to="/terrenos"
                  className="inline-flex min-h-[46px] items-center gap-2 border border-[#EBC79A]/55 bg-[#3B2614]/35 px-6 py-3 text-xs font-medium tracking-[0.12em] uppercase text-[#EBC79A] backdrop-blur-[2px] transition-colors hover:border-[#EBC79A] hover:text-[#FFFFFF] whitespace-nowrap"
                >
                  <span>Encontrar terrenos</span>
                </AppLink>
              </div>
            </div>

            {/* Ferramenta de busca integrada à primeira seção */}
            <div className="mt-12 lg:mt-14">
              <HomeSearchBar />
            </div>
          </div>
        </div>
      </section>

      {/* 1B. CAMPANHAS ATIVAS (GERENCIADAS NO PAINEL ADMINISTRATIVO) */}
      {campaigns.length > 0 && (
        <section className="border-b border-[#E8DDCD] bg-[#FFFFFF] py-12">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <div
              className={`grid grid-cols-1 gap-6 ${
                campaigns.length > 1 ? 'lg:grid-cols-2' : ''
              }`}
            >
              {campaigns.slice(0, 2).map((camp) => {
                const isWhatsApp = camp.ctaTarget.toLowerCase() === 'whatsapp';
                const externalUrl = safeExternalUrl(camp.ctaTarget);
                const isExternal = externalUrl.length > 0;

                return (
                  <div
                    key={camp.id}
                    className="flex flex-col justify-between gap-6 border border-[#E8DDCD] bg-[#FCF5EE] p-7 sm:flex-row sm:items-center sm:p-8"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B5B4B]">
                        <span className="font-semibold tracking-[0.16em] uppercase text-[#8F5A22]">
                          {camp.eyebrow || 'Campanha Novo Solo'}
                        </span>
                        {camp.highlightCity && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{camp.highlightCity}</span>
                          </>
                        )}
                        {camp.validUntil && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">Válida até {camp.validUntil}</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-serif text-2xl leading-tight font-medium text-[#3B2614] sm:text-3xl">
                        {camp.title}
                      </h2>
                      <p className="max-w-2xl text-sm leading-relaxed text-[#5A4A3C]">
                        {camp.description}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {isWhatsApp ? (
                        <button
                          type="button"
                          onClick={() =>
                            openWhatsApp({
                              subject: camp.title,
                              message: `Olá, Novo Solo! Vi a campanha "${camp.title}" no site e gostaria de mais informações.`,
                            })
                          }
                          className="inline-flex min-h-[44px] items-center gap-2 bg-[#3B2614] px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626] whitespace-nowrap"
                        >
                          <span>{camp.ctaLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#EBC79A]" />
                        </button>
                      ) : isExternal ? (
                        <a
                          href={externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center gap-2 bg-[#3B2614] px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626] whitespace-nowrap"
                        >
                          <span>{camp.ctaLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#EBC79A]" />
                        </a>
                      ) : (
                        <AppLink
                          to={safeInternalPath(camp.ctaTarget, '/imoveis')}
                          className="inline-flex min-h-[44px] items-center gap-2 bg-[#3B2614] px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626] whitespace-nowrap"
                        >
                          <span>{camp.ctaLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#EBC79A]" />
                        </AppLink>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 2. CATEGORIAS IMOBILIÁRIAS */}
      <section className="bg-[#FCF5EE] py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-4 border-b border-[#E8DDCD] pb-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
                Portfólio completo
              </p>
              <h2 className="mt-2 font-serif text-3xl leading-tight font-medium text-[#3B2614] sm:text-4xl">
                Cada etapa da vida pede um espaço diferente
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#5A4A3C]">
              Atuamos em todas as frentes do mercado imobiliário regional: moradia pronta, locação,
              terrenos para construir, imóveis comerciais e empreendimentos parceiros.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_CARDS.map((cat) => (
              <AppLink
                key={cat.title}
                to={cat.to}
                className="group relative flex flex-col overflow-hidden border border-[#E8DDCD] bg-[#FFFFFF] transition-colors duration-200 hover:border-[#C3853A]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#F4EADC]">
                  <SafeImage
                    src={cat.image}
                    alt={cat.alt}
                    fallbackTitle={cat.title}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3B2614]/55 via-[#3B2614]/10 to-transparent"
                    aria-hidden="true"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-[#3B2614] transition-colors group-hover:text-[#8F5A22]">
                      {cat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5A4A3C]">{cat.subtitle}</p>
                  </div>
                  <div className="mt-5 flex items-center gap-2 text-xs font-semibold tracking-[0.1em] uppercase text-[#3B2614] group-hover:text-[#8F5A22]">
                    <span>Explorar categoria</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              </AppLink>
            ))}
          </div>
        </div>
      </section>

      {/* 3. OPORTUNIDADES EM DESTAQUE (CATÁLOGO DEMONSTRATIVO) */}
      <section className="border-y border-[#E8DDCD] bg-[#FFFFFF] py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
                Catálogo de imóveis
              </p>
              <h2 className="mt-2 font-serif text-3xl leading-tight font-medium text-[#3B2614] sm:text-4xl">
                Seleção de oportunidades na região
              </h2>
              {isShowingDemoCatalog && (
                <p className="mt-2 text-xs leading-relaxed text-[#6B5B4B]">
                  Exibindo registros demonstrativos iniciais. Assim que os primeiros imóveis reais
                  forem publicados no Painel Administrativo, eles assumirão automaticamente o
                  catálogo oficial.
                </p>
              )}
            </div>

            <AppLink
              to="/imoveis"
              className="inline-flex items-center gap-2 border-b border-[#3B2614] pb-1 text-xs font-semibold tracking-[0.12em] uppercase text-[#3B2614] transition-colors hover:border-[#C3853A] hover:text-[#8F5A22] whitespace-nowrap self-start md:self-auto"
            >
              <span>Ver catálogo completo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </AppLink>
          </div>

          {loading ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-[440px] animate-pulse border border-[#E8DDCD] bg-[#FCF5EE]"
                />
              ))}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {featuredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3B. DESTAQUE EDITORIAL: MINHA CASA, MINHA VIDA FAÇA FÁCIL & SIMULADOR */}
      <section className="bg-[#3B2614] py-16 text-[#FCF5EE] lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#EBC79A]">
                Minha Casa, Minha Vida · Guia Faça Fácil
              </p>
              <h2 className="font-serif text-3xl leading-tight font-medium text-[#FFFFFF] sm:text-4xl">
                Descubra se a parcela cabe na sua renda antes de dar o primeiro passo
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#FCF5EE]/80 sm:text-base">
                Preparamos um guia visual completo com as faixas do programa, simulador educativo
                de comprometimento de 30%, comparativo entre Tabela Price e SAC, checklist de
                documentos e respostas claras para as principais dúvidas.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-3">
                <AppLink
                  to="/minha-casa-minha-vida"
                  className="inline-flex min-h-[46px] items-center gap-2 bg-[#C3853A] px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#3B2614] transition-colors hover:bg-[#E0A050] whitespace-nowrap"
                >
                  <span>Abrir simulador e guia MCMV</span>
                  <ArrowRight className="h-4 w-4" />
                </AppLink>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="border border-[#FCF5EE]/15 bg-[#FFFFFF]/5 p-5">
                <p className="font-serif text-2xl font-medium text-[#EBC79A]">Limite de 30%</p>
                <p className="mt-2 text-xs leading-relaxed text-[#FCF5EE]/75">
                  Medidor ao vivo de comprometimento de renda com sugestões práticas de ajuste.
                </p>
              </div>
              <div className="border border-[#FCF5EE]/15 bg-[#FFFFFF]/5 p-5">
                <p className="font-serif text-2xl font-medium text-[#EBC79A]">Price vs. SAC</p>
                <p className="mt-2 text-xs leading-relaxed text-[#FCF5EE]/75">
                  Compare a primeira parcela, a evolução do prazo e o impacto do uso do FGTS.
                </p>
              </div>
              <div className="border border-[#FCF5EE]/15 bg-[#FFFFFF]/5 p-5">
                <p className="font-serif text-2xl font-medium text-[#EBC79A]">Faça Fácil</p>
                <p className="mt-2 text-xs leading-relaxed text-[#FCF5EE]/75">
                  Passo a passo ilustrado e checklist interativo de documentos para organizar tudo.
                </p>
              </div>
              <div className="border border-[#FCF5EE]/15 bg-[#FFFFFF]/5 p-5">
                <p className="font-serif text-2xl font-medium text-[#EBC79A]">100% Transparente</p>
                <p className="mt-2 text-xs leading-relaxed text-[#FCF5EE]/75">
                  Orientação ética em conformidade com as normas do mercado e análise bancária oficial.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRESENÇA REGIONAL */}
      <section className="bg-[#FCF5EE] py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
                Atuação regional · Bacia do Juqueri e interior paulista
              </p>
              <h2 className="mt-2 font-serif text-3xl leading-tight font-medium text-[#3B2614] sm:text-4xl">
                Conhecemos a região. Entendemos as suas necessidades.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[#5A4A3C]">
                Escolher um imóvel também é escolher a cidade, o bairro e a rotina. Acompanhe as
                localidades em que a Novo Solo atua e filtre as oportunidades disponíveis em
                cada município.
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {REGIONAL_CITIES.map((city) => {
              const count = countByCity(city.name);
              return (
                <AppLink
                  key={city.slug}
                  to={`/regiao/${city.slug}`}
                  className="group flex flex-col justify-between border border-[#E8DDCD] bg-[#FFFFFF] p-7 transition-colors duration-200 hover:border-[#C3853A]"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#5A4A3C]">
                      <span className="inline-flex items-center gap-1.5 text-[#8F5A22]">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{city.state}</span>
                      </span>
                      <span className="tabular-nums text-[#6B5B4B]">
                        {count} {count === 1 ? 'registro' : 'registros'}
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-2xl font-medium text-[#3B2614] transition-colors group-hover:text-[#8F5A22]">
                      {city.name}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#6B5B4B]">{city.microregion}</p>
                    <p className="mt-4 text-sm leading-relaxed text-[#5A4A3C]">
                      {city.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 border-t border-[#F4EADC] pt-4 text-xs font-semibold tracking-[0.1em] uppercase text-[#3B2614] group-hover:text-[#8F5A22]">
                    <span>Ver imóveis em {city.name}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </AppLink>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. PILARES INSTITUCIONAIS + CONVITE A PROPRIETÁRIOS */}
      <section className="border-t border-[#E8DDCD] bg-[#FFFFFF] py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
            {/* Pilares institucionais */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
                  Essência Novo Solo
                </p>
                <h2 className="mt-2 font-serif text-3xl leading-tight font-medium text-[#3B2614] sm:text-4xl">
                  Uma nova geração de atendimento imobiliário na região
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5A4A3C]">
                  Segurança sem burocracia excessiva, sofisticação sem distanciamento e um olhar
                  humano para cada decisão patrimonial.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {PILLARS.map((pillar) => (
                  <div key={pillar.number} className="border-t border-[#E8DDCD] pt-5">
                    <span className="font-serif text-lg font-medium text-[#8F5A22] tabular-nums">
                      {pillar.number}.
                    </span>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-[#3B2614]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5A4A3C]">{pillar.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Chamada editorial para proprietários */}
            <div className="lg:col-span-5 flex flex-col justify-between border border-[#E8DDCD] bg-[#FCF5EE] p-8 sm:p-10">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
                  Para proprietários
                </p>
                <h3 className="mt-3 font-serif text-3xl leading-tight font-medium text-[#3B2614]">
                  Seu imóvel merece encontrar as pessoas certas.
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[#5A4A3C]">
                  Tem uma casa, apartamento, terreno ou espaço comercial para vender ou disponibilizar
                  para locação? Cadastre as informações iniciais do seu imóvel e conte com o
                  acompanhamento da Novo Solo.
                </p>
              </div>

              <div className="mt-8 space-y-4 border-t border-[#E8DDCD] pt-6">
                <AppLink
                  to="/anuncie"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#3B2614] px-6 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626]"
                >
                  <span>Anunciar meu imóvel</span>
                  <ArrowRight className="h-4 w-4 text-[#EBC79A]" />
                </AppLink>
                <AppLink
                  to="/sobre"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#3B2614] px-6 py-2.5 text-xs font-medium tracking-[0.1em] uppercase text-[#3B2614] transition-colors hover:bg-[#FFFFFF]"
                >
                  <span>Conheça a Novo Solo</span>
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
