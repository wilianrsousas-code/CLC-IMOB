import { useEffect, useMemo, useState } from 'react';
import { Heart, MessageCircle, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { PropertyCard } from '../components/PropertyCard';
import { useFavorites } from '../context/FavoritesContext';
import { AppLink, useRouter } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { ALL_CITIES, getNeighborhoodsByCity } from '../data/regions';
import {
  ALL_PRICE_RANGES,
  propertyRepository,
  RENT_PRICE_RANGES,
  SALE_PRICE_RANGES,
} from '../services/propertyRepository';
import {
  LandPurpose,
  PropertyCategory,
  PropertyListing,
  PropertyPurpose,
  SortOption,
} from '../types/property';

export type CatalogMode = 'todos' | 'comprar' | 'alugar' | 'terrenos';

interface CatalogPageProps {
  mode: CatalogMode;
}

const MODE_COPY: Record<
  CatalogMode,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    emptyNote: string;
  }
> = {
  comprar: {
    eyebrow: 'Compra de imóveis',
    title: 'Imóveis selecionados para viver ou investir',
    subtitle:
      'Explore casas, apartamentos, terrenos e imóveis comerciais em Franco da Rocha, Caieiras, Francisco Morato, Jundiaí e região.',
    emptyNote:
      'Não encontramos registros com os filtros atuais. Experimente ampliar a faixa de valor ou falar com nossa equipe para uma busca personalizada.',
  },
  alugar: {
    eyebrow: 'Locação · Praticidade e segurança',
    title: 'Seu próximo lar pode estar mais perto do que você imagina.',
    subtitle:
      'Pesquise casas, apartamentos e espaços comerciais para locação com atendimento próximo e transparente. Condições e detalhes de contratação são confirmados diretamente pela equipe CLC.',
    emptyNote:
      'Nenhum imóvel para locação corresponde exatamente aos filtros escolhidos. Fale conosco pelo WhatsApp para consultar novas entradas na região.',
  },
  terrenos: {
    eyebrow: 'Terrenos e Loteamentos',
    title: 'Grandes projetos começam com um lugar.',
    subtitle:
      'Terrenos residenciais, áreas comerciais e oportunidades em loteamentos selecionadas na Bacia do Juqueri e Jundiaí.',
    emptyNote:
      'Nenhum terreno corresponde aos critérios informados. Ajuste a metragem ou a cidade, ou solicite uma curadoria sob medida com a CLC.',
  },
  todos: {
    eyebrow: 'Catálogo CLC Imobiliária',
    title: 'Todos os imóveis disponíveis na plataforma',
    subtitle:
      'Filtre por finalidade, município, bairro, categoria ou faixa de preço para localizar oportunidades sob medida.',
    emptyNote:
      'Nenhum imóvel encontrado para os filtros aplicados. Limpe os filtros ou envie seu perfil de busca para nossa equipe.',
  },
};

export function CatalogPage({ mode }: CatalogPageProps) {
  const { searchParams } = useRouter();
  const { openWhatsApp } = useWhatsApp();
  const { favoriteIds, compareIds } = useFavorites();

  const initialCity = searchParams.get('cidade') || 'todas';
  const initialNeighborhood = searchParams.get('bairro') || 'todos';
  const initialCategory =
    mode === 'terrenos'
      ? 'terreno'
      : ((searchParams.get('tipo') as PropertyCategory | 'todos') || 'todos');
  const initialPurpose: PropertyPurpose | 'todos' =
    mode === 'comprar'
      ? 'venda'
      : mode === 'alugar'
      ? 'locacao'
      : mode === 'terrenos'
      ? 'venda'
      : ((searchParams.get('finalidade') as PropertyPurpose | 'todos') || 'todos');
  const initialPrice = searchParams.get('preco') || 'todos';

  const [purpose, setPurpose] = useState<PropertyPurpose | 'todos'>(initialPurpose);
  const [category, setCategory] = useState<PropertyCategory | 'todos'>(initialCategory);
  const [city, setCity] = useState<string>(initialCity);
  const [neighborhood, setNeighborhood] = useState<string>(initialNeighborhood);
  const [priceRange, setPriceRange] = useState<string>(initialPrice);
  const [minArea, setMinArea] = useState<string>('0');
  const [minBedrooms, setMinBedrooms] = useState<string>('0');
  const [landPurpose, setLandPurpose] = useState<LandPurpose | 'todos'>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('relevancia');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [loading, setLoading] = useState(true);

  // Sincroniza quando o usuário navega entre /comprar, /alugar, /terrenos ou muda query params
  useEffect(() => {
    setCity(searchParams.get('cidade') || 'todas');
    setNeighborhood(searchParams.get('bairro') || 'todos');
    setPriceRange(searchParams.get('preco') || 'todos');
    setCategory(
      mode === 'terrenos'
        ? 'terreno'
        : ((searchParams.get('tipo') as PropertyCategory | 'todos') || 'todos')
    );
    setPurpose(
      mode === 'comprar'
        ? 'venda'
        : mode === 'alugar'
        ? 'locacao'
        : mode === 'terrenos'
        ? 'venda'
        : ((searchParams.get('finalidade') as PropertyPurpose | 'todos') || 'todos')
    );
    setLandPurpose('todos');
    setMinArea('0');
    setMinBedrooms('0');
  }, [mode, searchParams]);

  const neighborhoods = useMemo(() => getNeighborhoodsByCity(city), [city]);

  const priceOptions = useMemo(() => {
    if (mode === 'alugar' || purpose === 'locacao') return RENT_PRICE_RANGES;
    if (mode === 'comprar' || mode === 'terrenos' || purpose === 'venda' || purpose === 'lancamento') {
      return SALE_PRICE_RANGES;
    }
    return ALL_PRICE_RANGES;
  }, [mode, purpose]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    propertyRepository
      .queryProperties({
        purpose,
        category: mode === 'terrenos' ? 'terreno' : category,
        city,
        neighborhood,
        priceRange,
        minArea: Number(minArea) || undefined,
        minBedrooms: mode === 'terrenos' || category === 'terreno' || category === 'comercial'
          ? undefined
          : Number(minBedrooms) || undefined,
        landPurpose: mode === 'terrenos' || category === 'terreno' ? landPurpose : undefined,
        searchQuery,
        sortBy,
      })
      .then((results) => {
        if (active) {
          setProperties(results);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    purpose,
    category,
    city,
    neighborhood,
    priceRange,
    minArea,
    minBedrooms,
    landPurpose,
    searchQuery,
    sortBy,
    mode,
  ]);

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    setNeighborhood('todos');
  };

  const resetFilters = () => {
    setCity('todas');
    setNeighborhood('todos');
    setPriceRange('todos');
    setMinArea('0');
    setMinBedrooms('0');
    setLandPurpose('todos');
    setSearchQuery('');
    setSortBy('relevancia');
    if (mode === 'todos') {
      setPurpose('todos');
      setCategory('todos');
    } else if (mode === 'comprar' || mode === 'alugar') {
      setCategory('todos');
    }
  };

  const copy = MODE_COPY[mode];
  const isLandMode = mode === 'terrenos' || category === 'terreno';
  const showBedroomsFilter = !isLandMode && category !== 'comercial';

  return (
    <div className="bg-[#FAF6EF] pb-20">
      {/* Cabeçalho editorial da seção */}
      <section className="border-b border-[#E6DFD3] bg-[#FFFFFF] py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
              {copy.eyebrow}
            </p>
            <h1 className="mt-2 font-serif text-3xl leading-tight font-medium text-[#222222] sm:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#4A4844] sm:text-base">
              {copy.subtitle}
            </p>
          </div>

          {!loading && properties.length > 0 && properties.every((p) => p.isDemo) && (
            <div className="mt-6 border border-[#E6DFD3] bg-[#FAF6EF] px-4 py-3 text-xs leading-relaxed text-[#4A4844]">
              <strong className="font-semibold text-[#222222]">Catálogo demonstrativo:</strong>{' '}
              Exibindo registros de demonstração iniciais. Assim que imóveis reais forem publicados
              pelo Painel Administrativo, eles aparecerão automaticamente nesta vitrine.
            </div>
          )}
        </div>
      </section>

      {/* Barra de filtros + resultados */}
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-10">
        {/* Botão de filtros no mobile */}
        <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
          <button
            type="button"
            onClick={() => setShowFiltersMobile((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 border border-[#222222] bg-[#FFFFFF] px-4 py-2 text-xs font-medium tracking-[0.1em] uppercase text-[#222222]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#A6822A]" />
            <span>{showFiltersMobile ? 'Ocultar filtros' : 'Filtrar imóveis'}</span>
          </button>

          <p className="text-xs text-[#4A4844] tabular-nums">
            {properties.length} {properties.length === 1 ? 'resultado' : 'resultados'}
          </p>
        </div>

        {/* Painel de filtros funcionais */}
        <div
          className={`${
            showFiltersMobile ? 'block' : 'hidden'
          } mb-8 border border-[#E6DFD3] bg-[#FFFFFF] p-6 lg:block`}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
            {/* Finalidade (exibido na visão geral) */}
            {mode === 'todos' && (
              <div>
                <label htmlFor="filter-purpose" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
                  Finalidade
                </label>
                <select
                  id="filter-purpose"
                  value={purpose}
                  onChange={(e) => {
                    setPurpose(e.target.value as PropertyPurpose | 'todos');
                    setPriceRange('todos');
                  }}
                  className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                >
                  <option value="todos">Todas</option>
                  <option value="venda">Compra / Venda</option>
                  <option value="locacao">Locação</option>
                  <option value="lancamento">Lançamento</option>
                </select>
              </div>
            )}

            {/* Tipo de imóvel (exceto página exclusiva de terrenos) */}
            {mode !== 'terrenos' && (
              <div>
                <label htmlFor="filter-category" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
                  Tipo de imóvel
                </label>
                <select
                  id="filter-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PropertyCategory | 'todos')}
                  className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                >
                  <option value="todos">Todos os tipos</option>
                  <option value="casa">Casas</option>
                  <option value="apartamento">Apartamentos</option>
                  {mode !== 'alugar' && <option value="terreno">Terrenos</option>}
                  <option value="comercial">Imóveis comerciais</option>
                </select>
              </div>
            )}

            {/* Finalidade específica de terreno */}
            {isLandMode && (
              <div>
                <label htmlFor="filter-land-purpose" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
                  Perfil do terreno
                </label>
                <select
                  id="filter-land-purpose"
                  value={landPurpose}
                  onChange={(e) => setLandPurpose(e.target.value as LandPurpose | 'todos')}
                  className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                >
                  <option value="todos">Todos os perfis</option>
                  <option value="residencial">Residencial</option>
                  <option value="comercial">Comercial</option>
                  <option value="loteamento">Loteamento</option>
                </select>
              </div>
            )}

            {/* Cidade */}
            <div>
              <label htmlFor="filter-city" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
                Cidade
              </label>
              <select
                id="filter-city"
                value={city}
                onChange={(e) => handleCityChange(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              >
                <option value="todas">Todas as cidades</option>
                {ALL_CITIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Bairro */}
            <div>
              <label htmlFor="filter-neighborhood" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
                Bairro
              </label>
              <select
                id="filter-neighborhood"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              >
                <option value="todos">Todos os bairros</option>
                {neighborhoods.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Faixa de preço */}
            <div>
              <label htmlFor="filter-price" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
                Faixa de preço
              </label>
              <select
                id="filter-price"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              >
                {priceOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Metragem mínima */}
            <div>
              <label htmlFor="filter-area" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
                Metragem mínima
              </label>
              <select
                id="filter-area"
                value={minArea}
                onChange={(e) => setMinArea(e.target.value)}
                className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              >
                <option value="0">Qualquer área</option>
                <option value="60">A partir de 60 m²</option>
                <option value="120">A partir de 120 m²</option>
                <option value="200">A partir de 200 m²</option>
                <option value="300">A partir de 300 m²</option>
                <option value="500">A partir de 500 m²</option>
              </select>
            </div>

            {/* Dormitórios (adaptado por categoria) */}
            {showBedroomsFilter && (
              <div>
                <label htmlFor="filter-bedrooms" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
                  Dormitórios
                </label>
                <select
                  id="filter-bedrooms"
                  value={minBedrooms}
                  onChange={(e) => setMinBedrooms(e.target.value)}
                  className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                >
                  <option value="0">Qualquer quantidade</option>
                  <option value="1">1+ dormitório</option>
                  <option value="2">2+ dormitórios</option>
                  <option value="3">3+ dormitórios</option>
                </select>
              </div>
            )}
          </div>

          {/* Linha secundária: busca por palavra/código + limpar filtros */}
          <div className="mt-5 flex flex-col gap-4 border-t border-[#F2ECE1] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1 max-w-md">
              <label htmlFor="filter-query" className="sr-only">
                Buscar por código de referência, bairro ou palavra-chave
              </label>
              <input
                id="filter-query"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por código (ex.: CLC-101), bairro ou característica..."
                className="h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3.5 text-sm text-[#222222] placeholder:text-[#6E675F] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              />
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.08em] uppercase text-[#4A4844] transition-colors hover:text-[#222222] whitespace-nowrap self-start sm:self-auto"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Limpar filtros</span>
            </button>
          </div>
        </div>

        {/* Barra de contagem, acesso a favoritos/comparador e ordenação */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="text-sm text-[#4A4844] tabular-nums">
              <strong className="font-semibold text-[#222222]">{properties.length}</strong>{' '}
              {properties.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}
              {city !== 'todas' ? ` em ${city}` : ''}
            </p>

            <AppLink
              to="/favoritos"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#222222] underline decoration-[#C9A03B] underline-offset-4 hover:text-[#A6822A] tabular-nums whitespace-nowrap"
            >
              <Heart className="h-3.5 w-3.5 text-[#C9A03B]" />
              <span>
                Favoritos ({favoriteIds.length}) · Comparar ({compareIds.length}/3)
              </span>
            </AppLink>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="catalog-sort" className="text-xs font-medium text-[#4A4844] whitespace-nowrap">
              Ordenar por
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 border border-[#E6DFD3] bg-[#FFFFFF] px-3 text-xs font-medium text-[#222222] focus:border-[#C9A03B]"
            >
              <option value="relevancia">Relevância</option>
              <option value="menor-valor">Menor valor</option>
              <option value="maior-valor">Maior valor</option>
              <option value="maior-area">Maior área</option>
              <option value="mais-recentes">Mais recentes</option>
            </select>
          </div>
        </div>

        {/* Grade de resultados */}
        {loading ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-[460px] animate-pulse border border-[#E6DFD3] bg-[#FFFFFF]"
              />
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="border border-[#E6DFD3] bg-[#FFFFFF] px-6 py-14 text-center">
            <h2 className="font-serif text-2xl font-medium text-[#222222]">
              Nenhum imóvel com essa combinação
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#4A4844]">
              {copy.emptyNote}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#222222] px-5 py-2.5 text-xs font-medium tracking-[0.1em] uppercase text-[#222222] transition-colors hover:bg-[#FAF6EF]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Limpar filtros</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openWhatsApp({
                    subject: 'Busca personalizada de imóvel',
                    message: `Olá, CLC Imobiliária! Estou procurando um imóvel (${
                      mode === 'terrenos'
                        ? 'Terreno'
                        : mode === 'alugar'
                        ? 'Locação'
                        : 'Compra'
                    }${city !== 'todas' ? ` em ${city}` : ''}) e gostaria de atendimento personalizado.`,
                  })
                }
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#222222] px-5 py-2.5 text-xs font-medium tracking-[0.1em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#3A3835]"
              >
                <MessageCircle className="h-4 w-4 text-[#E5CCA0]" />
                <span>Solicitar busca pelo WhatsApp</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
