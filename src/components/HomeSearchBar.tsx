import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { ALL_CITIES, getNeighborhoodsByCity } from '../data/regions';
import { RENT_PRICE_RANGES, SALE_PRICE_RANGES } from '../services/propertyRepository';

export function HomeSearchBar() {
  const { navigate } = useRouter();
  const [purpose, setPurpose] = useState<'venda' | 'locacao'>('venda');
  const [city, setCity] = useState('todas');
  const [neighborhood, setNeighborhood] = useState('todos');
  const [category, setCategory] = useState('todos');
  const [priceRange, setPriceRange] = useState('todos');

  const neighborhoods = useMemo(() => getNeighborhoodsByCity(city), [city]);
  const priceOptions = purpose === 'locacao' ? RENT_PRICE_RANGES : SALE_PRICE_RANGES;

  const handlePurposeChange = (next: 'venda' | 'locacao') => {
    setPurpose(next);
    setPriceRange('todos');
  };

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    setNeighborhood('todos');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city !== 'todas') params.set('cidade', city);
    if (neighborhood !== 'todos') params.set('bairro', neighborhood);
    if (category !== 'todos') params.set('tipo', category);
    if (priceRange !== 'todos') params.set('preco', priceRange);

    const baseRoute =
      category === 'terreno' && purpose === 'venda'
        ? '/terrenos'
        : purpose === 'locacao'
        ? '/alugar'
        : '/comprar';

    const query = params.toString();
    navigate(query ? `${baseRoute}?${query}` : baseRoute);
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Busca rápida de imóveis"
      className="border border-[#E6DFD3] bg-[#FFFFFF] p-5 shadow-lg sm:p-7"
    >
      {/* Seletor funcional de finalidade */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#F2ECE1] pb-4">
        <div className="inline-flex border border-[#E6DFD3] bg-[#FAF6EF] p-1" role="tablist" aria-label="Finalidade da busca">
          <button
            type="button"
            role="tab"
            aria-selected={purpose === 'venda'}
            onClick={() => handlePurposeChange('venda')}
            className={`px-5 py-2 text-xs font-medium tracking-[0.1em] uppercase transition-colors whitespace-nowrap ${
              purpose === 'venda'
                ? 'bg-[#222222] text-[#FFFFFF]'
                : 'text-[#4A4844] hover:text-[#222222]'
            }`}
          >
            Comprar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={purpose === 'locacao'}
            onClick={() => handlePurposeChange('locacao')}
            className={`px-5 py-2 text-xs font-medium tracking-[0.1em] uppercase transition-colors whitespace-nowrap ${
              purpose === 'locacao'
                ? 'bg-[#222222] text-[#FFFFFF]'
                : 'text-[#4A4844] hover:text-[#222222]'
            }`}
          >
            Alugar
          </button>
        </div>

        <p className="text-xs text-[#4A4844]">
          Bacia do Juqueri, Jundiaí e municípios próximos
        </p>
      </div>

      {/* Campos de filtro */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <label htmlFor="home-city" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
            Cidade
          </label>
          <select
            id="home-city"
            value={city}
            onChange={(e) => handleCityChange(e.target.value)}
            className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] transition-colors focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
          >
            <option value="todas">Todas as cidades</option>
            {ALL_CITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="home-neighborhood" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
            Bairro
          </label>
          <select
            id="home-neighborhood"
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] transition-colors focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
          >
            <option value="todos">Todos os bairros</option>
            {neighborhoods.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="home-category" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
            Tipo de imóvel
          </label>
          <select
            id="home-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] transition-colors focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
          >
            <option value="todos">Todos os tipos</option>
            <option value="casa">Casas</option>
            <option value="apartamento">Apartamentos</option>
            <option value="terreno">Terrenos</option>
            <option value="comercial">Imóveis comerciais</option>
          </select>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="home-price" className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#4A4844]">
            Faixa de preço
          </label>
          <select
            id="home-price"
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/50 px-3 text-sm text-[#222222] transition-colors focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
          >
            {priceOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end lg:col-span-2">
          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#C9A03B] px-5 text-xs font-semibold tracking-[0.1em] uppercase text-[#222222] transition-colors hover:bg-[#B89030] whitespace-nowrap"
          >
            <Search className="h-4 w-4" />
            <span>Buscar</span>
          </button>
        </div>
      </div>
    </form>
  );
}
