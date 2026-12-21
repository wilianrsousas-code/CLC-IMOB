export type PropertyPurpose = 'venda' | 'locacao' | 'lancamento';

export type PropertyCategory = 'casa' | 'apartamento' | 'terreno' | 'comercial';

export type LandPurpose = 'residencial' | 'comercial' | 'loteamento' | 'misto';

export type SortOption =
  | 'relevancia'
  | 'menor-valor'
  | 'maior-valor'
  | 'maior-area'
  | 'mais-recentes';

export interface PropertyMedia {
  url: string;
  alt: string;
  caption?: string;
}

export interface PropertyListing {
  id: string;
  slug: string;
  referenceCode: string;
  title: string;
  purpose: PropertyPurpose;
  category: PropertyCategory;
  city: string;
  neighborhood: string;
  regionNote: string;
  locationDisclosure: string;
  price?: number | null;
  priceLabel?: string;
  condominiumFee?: number | null;
  iptuAnnual?: number | null;
  areaTotal: number;
  areaBuilt?: number;
  bedrooms?: number;
  suites?: number;
  bathrooms?: number;
  parkingSpaces?: number;
  /** Campos específicos para terrenos */
  landPurpose?: LandPurpose;
  frontageMeters?: number;
  topography?: string;
  zoningNote?: string;
  /** Campos específicos para imóveis comerciais */
  commercialRooms?: number;
  ceilingHeight?: string;
  summary: string;
  description: string;
  features: string[];
  commercialNotes: string[];
  images: PropertyMedia[];
  featured?: boolean;
  publishedAt: string;
  /** Identificador explícito de registro demonstrativo */
  isDemo: boolean;
}

export interface DevelopmentFloorPlan {
  id: string;
  title: string;
  areaSqm: number;
  bedrooms: number;
  suites?: number;
  bathrooms: number;
  parkingSpaces: number;
  highlights: string[];
  layoutType: 'compact' | 'family' | 'garden';
}

export interface PartnerDevelopment {
  id: string;
  slug: string;
  referenceCode: string;
  developerName: string;
  projectName: string;
  city: string;
  neighborhood: string;
  locationNote: string;
  stage: 'Breve lançamento' | 'Lançamento' | 'Em obras' | 'Pronto para morar';
  startingPrice?: number | null;
  typologySummary: string;
  areaRange: string;
  summary: string;
  description: string;
  features: string[];
  confirmedCommercialInfo: string[];
  images: PropertyMedia[];
  floorPlans: DevelopmentFloorPlan[];
  isDemo: boolean;
}

export interface PropertyFilterCriteria {
  purpose?: PropertyPurpose | 'todos';
  category?: PropertyCategory | 'todos';
  city?: string;
  neighborhood?: string;
  priceRange?: string;
  minArea?: number;
  minBedrooms?: number;
  landPurpose?: LandPurpose | 'todos';
  searchQuery?: string;
  sortBy?: SortOption;
}

/**
 * Contrato preparado para futura integração com painel administrativo autenticado
 * (ex.: Firebase Authentication + Firestore ou CRM imobiliário).
 */
export interface PropertyRepository {
  getAllProperties(): Promise<PropertyListing[]>;
  getPropertyBySlug(slug: string): Promise<PropertyListing | null>;
  queryProperties(criteria: PropertyFilterCriteria): Promise<PropertyListing[]>;
  getSimilarProperties(property: PropertyListing, limit?: number): Promise<PropertyListing[]>;
  getAllDevelopments(): Promise<PartnerDevelopment[]>;
  getDevelopmentBySlug(slug: string): Promise<PartnerDevelopment | null>;
}

export interface AdminPropertyWriteContract {
  createProperty(input: Omit<PropertyListing, 'id' | 'publishedAt'>): Promise<string>;
  updateProperty(id: string, patch: Partial<PropertyListing>): Promise<void>;
  setPublishStatus(id: string, published: boolean): Promise<void>;
  deleteProperty(id: string): Promise<void>;
}
