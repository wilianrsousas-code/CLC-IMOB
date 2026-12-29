import { LandPurpose, PropertyCategory, PropertyPurpose } from './property';

export interface AdminUserRecord {
  uid: string;
  email: string;
  name: string;
  role: 'admin';
  addedBy: string;
  createdAt: string;
  /** true = acesso liberado pelo e-mail Google (sem código UID). */
  byEmail?: boolean;
}

export interface ManagedPropertyRecord {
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
  price: number | null;
  priceLabel: string;
  condominiumFee: number | null;
  areaTotal: number;
  areaBuilt: number | null;
  bedrooms: number | null;
  suites: number | null;
  bathrooms: number | null;
  parkingSpaces: number | null;
  landPurpose: LandPurpose | '';
  frontageMeters: number | null;
  topography: string;
  zoningNote: string;
  commercialRooms: number | null;
  ceilingHeight: string;
  summary: string;
  description: string;
  features: string[];
  commercialNotes: string[];
  imageUrls: string[];
  featured: boolean;
  published: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignRecord {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaTarget: string;
  highlightCity: string;
  validUntil: string;
  active: boolean;
  priority: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettingsRecord {
  whatsappNumber: string;
  phoneDisplay: string;
  contactEmail: string;
  creci: string;
  responsibleName: string;
  officeAddress: string;
  officeHours: string;
  logoUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  aboutLeaderBio: string;
  aboutLeaderPhotoUrl: string;
  updatedBy?: string;
  updatedAt?: string;
}

export type LeadSource =
  | 'property_detail'
  | 'contact_page'
  | 'advertise_property'
  | 'development_interest';

export type LeadStatus = 'novo' | 'em_atendimento' | 'concluido' | 'arquivado';

export interface LeadRecord {
  id: string;
  source: LeadSource;
  name: string;
  phone: string;
  email: string;
  city: string;
  neighborhood: string;
  subject: string;
  propertyCode: string;
  message: string;
  status: LeadStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PublicLeadInput {
  source: LeadSource;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  neighborhood?: string;
  subject: string;
  propertyCode?: string;
  message?: string;
}
