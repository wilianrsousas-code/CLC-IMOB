import { DEMO_DEVELOPMENTS } from '../data/demoDevelopments';
import { DEMO_PROPERTIES } from '../data/demoProperties';
import { fetchPublishedPropertiesLive } from './firestoreService';
import {
  PartnerDevelopment,
  PropertyFilterCriteria,
  PropertyListing,
  PropertyRepository,
} from '../types/property';

export interface PriceRangeOption {
  value: string;
  label: string;
  min?: number;
  max?: number;
}

export const SALE_PRICE_RANGES: PriceRangeOption[] = [
  { value: 'todos', label: 'Qualquer valor' },
  { value: '0-250000', label: 'Até R$ 250 mil', min: 0, max: 250000 },
  { value: '250000-500000', label: 'R$ 250 mil a R$ 500 mil', min: 250000, max: 500000 },
  { value: '500000-800000', label: 'R$ 500 mil a R$ 800 mil', min: 500000, max: 800000 },
  { value: '800000-plus', label: 'Acima de R$ 800 mil', min: 800000 },
];

export const RENT_PRICE_RANGES: PriceRangeOption[] = [
  { value: 'todos', label: 'Qualquer aluguel' },
  { value: '0-2000', label: 'Até R$ 2.000/mês', min: 0, max: 2000 },
  { value: '2000-3500', label: 'R$ 2.000 a R$ 3.500/mês', min: 2000, max: 3500 },
  { value: '3500-plus', label: 'Acima de R$ 3.500/mês', min: 3500 },
];

export const ALL_PRICE_RANGES: PriceRangeOption[] = [
  { value: 'todos', label: 'Qualquer faixa de valor' },
  { value: '0-3500', label: 'Locação até R$ 3.500/mês', min: 0, max: 3500 },
  { value: '3500-10000', label: 'Locação acima de R$ 3.500/mês', min: 3500, max: 10000 },
  { value: '10000-300000', label: 'Compra até R$ 300 mil', min: 10000, max: 300000 },
  { value: '300000-600000', label: 'Compra R$ 300 mil a R$ 600 mil', min: 300000, max: 600000 },
  { value: '600000-plus', label: 'Compra acima de R$ 600 mil', min: 600000 },
];

function parsePriceBounds(priceRange?: string): { min?: number; max?: number } {
  if (!priceRange || priceRange === 'todos') return {};
  if (priceRange.endsWith('-plus')) {
    const min = Number(priceRange.replace('-plus', ''));
    return Number.isNaN(min) ? {} : { min };
  }
  const [minStr, maxStr] = priceRange.split('-');
  const min = Number(minStr);
  const max = Number(maxStr);
  return {
    min: Number.isNaN(min) ? undefined : min,
    max: Number.isNaN(max) ? undefined : max,
  };
}

export function filterPropertiesSync(
  source: PropertyListing[],
  criteria: PropertyFilterCriteria
): PropertyListing[] {
  const bounds = parsePriceBounds(criteria.priceRange);
  const q = criteria.searchQuery?.trim().toLowerCase() ?? '';

  const filtered = source.filter((item) => {
    if (criteria.purpose && criteria.purpose !== 'todos') {
      if (criteria.purpose === 'venda') {
        // Na busca de compra, inclui venda e lançamentos voltados à aquisição
        if (item.purpose !== 'venda' && item.purpose !== 'lancamento') return false;
      } else if (item.purpose !== criteria.purpose) {
        return false;
      }
    }

    if (criteria.category && criteria.category !== 'todos' && item.category !== criteria.category) {
      return false;
    }

    if (criteria.city && criteria.city !== 'todas' && item.city !== criteria.city) {
      return false;
    }

    if (
      criteria.neighborhood &&
      criteria.neighborhood !== 'todos' &&
      item.neighborhood !== criteria.neighborhood
    ) {
      return false;
    }

    if (criteria.landPurpose && criteria.landPurpose !== 'todos') {
      if (item.landPurpose !== criteria.landPurpose) return false;
    }

    if (criteria.minArea && criteria.minArea > 0) {
      if (item.areaTotal < criteria.minArea) return false;
    }

    if (criteria.minBedrooms && criteria.minBedrooms > 0) {
      if (!item.bedrooms || item.bedrooms < criteria.minBedrooms) return false;
    }

    if (bounds.min !== undefined || bounds.max !== undefined) {
      if (item.price === null || item.price === undefined) return false;
      if (bounds.min !== undefined && item.price < bounds.min) return false;
      if (bounds.max !== undefined && item.price > bounds.max) return false;
    }

    if (q.length > 0) {
      const haystack = [
        item.title,
        item.referenceCode,
        item.city,
        item.neighborhood,
        item.category,
        item.summary,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (criteria.sortBy) {
    case 'menor-valor':
      sorted.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
      break;
    case 'maior-valor':
      sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
      break;
    case 'maior-area':
      sorted.sort((a, b) => b.areaTotal - a.areaTotal);
      break;
    case 'mais-recentes':
      sorted.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
      break;
    case 'relevancia':
    default:
      sorted.sort((a, b) => {
        const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        if (featDiff !== 0) return featDiff;
        return b.publishedAt.localeCompare(a.publishedAt);
      });
      break;
  }

  return sorted;
}

/**
 * Repositório conectado ao Firebase Firestore:
 * - Consulta os imóveis publicados pela CLC Imobiliária no banco de dados real.
 * - Enquanto nenhum imóvel real estiver publicado no painel administrativo,
 *   apresenta os registros demonstrativos (claramente marcados com isDemo: true)
 *   para manter a navegação e validação completas.
 */
class HybridFirestorePropertyRepository implements PropertyRepository {
  private async resolveProperties(): Promise<PropertyListing[]> {
    const liveItems = await fetchPublishedPropertiesLive();
    if (liveItems.length > 0) {
      return liveItems;
    }
    return DEMO_PROPERTIES;
  }

  async getAllProperties(): Promise<PropertyListing[]> {
    return this.resolveProperties();
  }

  async getPropertyBySlug(slug: string): Promise<PropertyListing | null> {
    const items = await this.resolveProperties();
    return items.find((item) => item.slug === slug) ?? null;
  }

  async queryProperties(criteria: PropertyFilterCriteria): Promise<PropertyListing[]> {
    const items = await this.resolveProperties();
    return filterPropertiesSync(items, criteria);
  }

  async getSimilarProperties(property: PropertyListing, limit = 3): Promise<PropertyListing[]> {
    const items = await this.resolveProperties();
    const candidates = items.filter((item) => item.id !== property.id);
    candidates.sort((a, b) => {
      const score = (p: PropertyListing) => {
        let s = 0;
        if (p.category === property.category) s += 3;
        if (p.purpose === property.purpose) s += 2;
        if (p.city === property.city) s += 2;
        return s;
      };
      return score(b) - score(a);
    });
    return candidates.slice(0, limit);
  }

  async getAllDevelopments(): Promise<PartnerDevelopment[]> {
    return DEMO_DEVELOPMENTS;
  }

  async getDevelopmentBySlug(slug: string): Promise<PartnerDevelopment | null> {
    return DEMO_DEVELOPMENTS.find((item) => item.slug === slug) ?? null;
  }
}

export const propertyRepository: PropertyRepository = new HybridFirestorePropertyRepository();

export const CATEGORY_LABELS: Record<string, string> = {
  casa: 'Casa',
  apartamento: 'Apartamento',
  terreno: 'Terreno',
  comercial: 'Imóvel Comercial',
};

export const PURPOSE_LABELS: Record<string, string> = {
  venda: 'Venda',
  locacao: 'Locação',
  lancamento: 'Lançamento',
};

export const LAND_PURPOSE_LABELS: Record<string, string> = {
  residencial: 'Residencial',
  comercial: 'Comercial',
  loteamento: 'Loteamento',
  misto: 'Uso misto',
};
