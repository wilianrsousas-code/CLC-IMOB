export interface RegionalCityInfo {
  name: string;
  slug: string;
  state: string;
  microregion: string;
  headline: string;
  description: string;
  highlights: string[];
  neighborhoods: string[];
}

export const REGIONAL_CITIES: RegionalCityInfo[] = [
  {
    name: 'Franco da Rocha',
    slug: 'franco-da-rocha',
    state: 'SP',
    microregion: 'Bacia do Juqueri',
    headline: 'Conectividade ferroviária e crescimento residencial contínuo',
    description:
      'Polo regional com acesso facilitado pela Linha 7-Rubi e Parque Estadual do Juquery, reunindo bairros consolidados, novos condomínios e oportunidades comerciais.',
    highlights: ['Acesso à Linha 7-Rubi', 'Entorno do Parque Estadual do Juquery', 'Comércio central estruturado'],
    neighborhoods: ['Centro', 'Jardim Benintendi', 'Vila Lanfranchi', 'Parque Vitória', 'Estância Lago Azul'],
  },
  {
    name: 'Caieiras',
    slug: 'caieiras',
    state: 'SP',
    microregion: 'Bacia do Juqueri',
    headline: 'Qualidade de vida cercada por áreas verdes e acesso ágil à capital',
    description:
      'Reconhecida pelo equilíbrio entre natureza preservada e infraestrutura urbana, com bairros planejados, condomínios horizontais e ligação rápida ao Rodoanel e Rodovia dos Bandeirantes.',
    highlights: ['Proximidade ao Rodoanel Norte/Oeste', 'Bairros arborizados', 'Condomínios residenciais'],
    neighborhoods: ['Centro', 'Serpa', 'Laranjeiras', 'Nova Caieiras', 'Jardim Marcelino'],
  },
  {
    name: 'Francisco Morato',
    slug: 'francisco-morato',
    state: 'SP',
    microregion: 'Bacia do Juqueri',
    headline: 'Oportunidades acessíveis para moradia, terrenos e empreendimentos',
    description:
      'Município em transformação urbana com demanda ativa por moradia própria, terrenos residenciais e pontos comerciais em eixos de grande circulação.',
    highlights: ['Eixo de expansão residencial', 'Terrenos e loteamentos', 'Acesso metropolitano pela Linha 7'],
    neighborhoods: ['Centro', 'Belém Capela', 'Jardim Primavera', 'Parque Paulista', 'Vila Rossi'],
  },
  {
    name: 'Jundiaí',
    slug: 'jundiai',
    state: 'SP',
    microregion: 'Aglomeração Urbana de Jundiaí',
    headline: 'Alto padrão de infraestrutura, serviços e valorização imobiliária',
    description:
      'Um dos principais polos econômicos e residenciais do interior paulista, conectando o eixo Anhanguera-Bandeirantes a bairros nobres, apartamentos modernos e condomínios fechados.',
    highlights: ['Eixo Anhanguera e Bandeirantes', 'Infraestrutura completa de serviços', 'Alta liquidez residencial'],
    neighborhoods: ['Jardim Botânico', 'Medeiros', 'Eloy Chaves', 'Vila Arens', 'Malota'],
  },
];

export const ALL_CITIES = REGIONAL_CITIES.map((c) => c.name);

export function getNeighborhoodsByCity(city?: string): string[] {
  if (!city || city === 'todas') {
    return Array.from(new Set(REGIONAL_CITIES.flatMap((c) => c.neighborhoods))).sort();
  }
  const found = REGIONAL_CITIES.find((c) => c.name === city);
  return found ? found.neighborhoods : [];
}
