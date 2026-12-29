import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import { DEMO_PROPERTIES } from '../data/demoProperties';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  AdminUserRecord,
  CampaignRecord,
  LeadRecord,
  LeadStatus,
  ManagedPropertyRecord,
  SiteSettingsRecord,
} from '../types/admin';
import { LandPurpose, PropertyCategory, PropertyListing, PropertyPurpose } from '../types/property';

function createValidDocId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function slugifyText(raw: string): string {
  const cleaned = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 150);
  return cleaned.length >= 3 ? cleaned : `imovel-${Date.now().toString(36)}`;
}

export function sanitizeReferenceCode(raw: string): string {
  const cleaned = raw
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 32);
  return cleaned.length >= 2 ? cleaned : `NS-${Math.floor(1000 + Math.random() * 9000)}`;
}

function toIsoDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function sanitizeImageUrls(urls: string[]): string[] {
  return urls
    .map((u) => u.trim())
    .filter(
      (u) =>
        u.length > 0 &&
        u.length <= 500 &&
        (/^https:\/\/./i.test(u) ||
          /^fs:[A-Za-z0-9_-]{1,120}$/.test(u) ||
          (u.startsWith('/') && !u.startsWith('//')))
    )
    .slice(0, 10);
}

function sanitizeStringList(items: string[], maxItems: number): string[] {
  return items
    .map((item) => item.trim().slice(0, 500))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

function mapDocToManagedProperty(id: string, data: Record<string, unknown>): ManagedPropertyRecord {
  return {
    id,
    slug: String(data.slug ?? id),
    referenceCode: String(data.referenceCode ?? 'NS-000'),
    title: String(data.title ?? ''),
    purpose: (data.purpose as PropertyPurpose) || 'venda',
    category: (data.category as PropertyCategory) || 'casa',
    city: String(data.city ?? ''),
    neighborhood: String(data.neighborhood ?? ''),
    regionNote: String(data.regionNote ?? ''),
    locationDisclosure: String(
      data.locationDisclosure ??
        'Endereço exato informado mediante agendamento de visita acompanhada com a Novo Solo.'
    ),
    price: typeof data.price === 'number' ? data.price : null,
    priceLabel: String(data.priceLabel ?? ''),
    condominiumFee: typeof data.condominiumFee === 'number' ? data.condominiumFee : null,
    areaTotal: typeof data.areaTotal === 'number' ? data.areaTotal : 1,
    areaBuilt: typeof data.areaBuilt === 'number' ? data.areaBuilt : null,
    bedrooms: typeof data.bedrooms === 'number' ? data.bedrooms : null,
    suites: typeof data.suites === 'number' ? data.suites : null,
    bathrooms: typeof data.bathrooms === 'number' ? data.bathrooms : null,
    parkingSpaces: typeof data.parkingSpaces === 'number' ? data.parkingSpaces : null,
    landPurpose: (data.landPurpose as LandPurpose | '') ?? '',
    frontageMeters: typeof data.frontageMeters === 'number' ? data.frontageMeters : null,
    topography: String(data.topography ?? ''),
    zoningNote: String(data.zoningNote ?? ''),
    commercialRooms: typeof data.commercialRooms === 'number' ? data.commercialRooms : null,
    ceilingHeight: String(data.ceilingHeight ?? ''),
    summary: String(data.summary ?? ''),
    description: String(data.description ?? ''),
    features: Array.isArray(data.features) ? data.features.map(String) : [],
    commercialNotes: Array.isArray(data.commercialNotes) ? data.commercialNotes.map(String) : [],
    imageUrls: Array.isArray(data.imageUrls) ? data.imageUrls.map(String) : [],
    featured: Boolean(data.featured),
    published: Boolean(data.published),
    createdBy: String(data.createdBy ?? ''),
    createdAt: toIsoDate(data.createdAt),
    updatedAt: toIsoDate(data.updatedAt),
  };
}

export function managedPropertyToListing(record: ManagedPropertyRecord): PropertyListing {
  const fallbackImage = '/src/assets/images/hero_clc_residence_1797199176309.jpg';
  const urls = record.imageUrls.length > 0 ? record.imageUrls : [fallbackImage];

  return {
    id: record.id,
    slug: record.slug,
    referenceCode: record.referenceCode,
    title: record.title,
    purpose: record.purpose,
    category: record.category,
    city: record.city,
    neighborhood: record.neighborhood,
    regionNote:
      record.regionNote ||
      `Localizado em ${record.neighborhood}, ${record.city} — SP, atendido pela equipe Novo Solo.`,
    locationDisclosure:
      record.locationDisclosure ||
      'Endereço exato disponibilizado mediante agendamento de visita acompanhada com a Novo Solo.',
    price: record.price,
    priceLabel: record.priceLabel || (record.purpose === 'locacao' ? '/ mês' : undefined),
    condominiumFee: record.condominiumFee,
    areaTotal: record.areaTotal,
    areaBuilt: record.areaBuilt ?? undefined,
    bedrooms: record.bedrooms ?? undefined,
    suites: record.suites ?? undefined,
    bathrooms: record.bathrooms ?? undefined,
    parkingSpaces: record.parkingSpaces ?? undefined,
    landPurpose: record.landPurpose || undefined,
    frontageMeters: record.frontageMeters ?? undefined,
    topography: record.topography || undefined,
    zoningNote: record.zoningNote || undefined,
    commercialRooms: record.commercialRooms ?? undefined,
    ceilingHeight: record.ceilingHeight || undefined,
    summary: record.summary,
    description: record.description,
    features: record.features,
    commercialNotes:
      record.commercialNotes.length > 0
        ? record.commercialNotes
        : ['Valores, disponibilidade e condições sujeitos à confirmação junto à Novo Solo.'],
    images: urls.map((url, idx) => ({
      url,
      alt: `${record.title} — imagem ${idx + 1}`,
    })),
    featured: record.featured,
    publishedAt: record.updatedAt || record.createdAt,
    isDemo: false,
  };
}

function mapDocToCampaign(id: string, data: Record<string, unknown>): CampaignRecord {
  return {
    id,
    eyebrow: String(data.eyebrow ?? ''),
    title: String(data.title ?? ''),
    description: String(data.description ?? ''),
    ctaLabel: String(data.ctaLabel ?? 'Saiba mais'),
    ctaTarget: String(data.ctaTarget ?? '/imoveis'),
    highlightCity: String(data.highlightCity ?? ''),
    validUntil: String(data.validUntil ?? ''),
    active: Boolean(data.active),
    priority: typeof data.priority === 'number' ? data.priority : 10,
    createdBy: String(data.createdBy ?? ''),
    createdAt: toIsoDate(data.createdAt),
    updatedAt: toIsoDate(data.updatedAt),
  };
}

function mapDocToLead(id: string, data: Record<string, unknown>): LeadRecord {
  return {
    id,
    source: (data.source as LeadRecord['source']) || 'contact_page',
    name: String(data.name ?? ''),
    phone: String(data.phone ?? ''),
    email: String(data.email ?? ''),
    city: String(data.city ?? ''),
    neighborhood: String(data.neighborhood ?? ''),
    subject: String(data.subject ?? ''),
    propertyCode: String(data.propertyCode ?? ''),
    message: String(data.message ?? ''),
    status: (data.status as LeadStatus) || 'novo',
    adminNotes: String(data.adminNotes ?? ''),
    createdAt: toIsoDate(data.createdAt),
    updatedAt: data.updatedAt ? toIsoDate(data.updatedAt) : undefined,
  };
}

// ============================================================================
// PUBLIC READS (bounded getDocs, zero unnecessary listeners)
// ============================================================================

let cachedLiveProperties: { fetchedAt: number; items: PropertyListing[] } | null = null;
const CACHE_TTL_MS = 20_000;

export function invalidateLivePropertiesCache() {
  cachedLiveProperties = null;
}

export async function fetchPublishedPropertiesLive(): Promise<PropertyListing[]> {
  if (cachedLiveProperties && Date.now() - cachedLiveProperties.fetchedAt < CACHE_TTL_MS) {
    return cachedLiveProperties.items;
  }

  try {
    const q = query(collection(db, 'properties'), where('published', '==', true), limit(100));
    const snapshot = await getDocs(q);
    const items = snapshot.docs
      .map((d) => managedPropertyToListing(mapDocToManagedProperty(d.id, d.data() as Record<string, unknown>)))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

    cachedLiveProperties = { fetchedAt: Date.now(), items };
    return items;
  } catch (error) {
    console.warn('Não foi possível ler imóveis publicados do Firestore; usando fallback.', error);
    return [];
  }
}

/**
 * Campanha com "válida até" vencida sai do site sozinha.
 * Aceita "30/06/2026" ou "2026-06-30"; texto livre que não for data não esconde nada.
 */
export function isCampaignExpired(validUntil: string, now: Date = new Date()): boolean {
  const value = (validUntil || '').trim();
  let y = 0;
  let m = 0;
  let d = 0;
  const br = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (br) {
    d = Number(br[1]);
    m = Number(br[2]);
    y = Number(br[3]);
  } else if (iso) {
    y = Number(iso[1]);
    m = Number(iso[2]);
    d = Number(iso[3]);
  } else {
    return false;
  }
  const endOfDay = new Date(y, m - 1, d, 23, 59, 59);
  if (Number.isNaN(endOfDay.getTime()) || endOfDay.getMonth() !== m - 1) return false;
  return endOfDay.getTime() < now.getTime();
}

export async function fetchActiveCampaignsLive(): Promise<CampaignRecord[]> {
  try {
    const q = query(collection(db, 'campaigns'), where('active', '==', true), limit(20));
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => mapDocToCampaign(d.id, d.data() as Record<string, unknown>))
      .filter((c) => !isCampaignExpired(c.validUntil))
      .sort((a, b) => b.priority - a.priority || b.updatedAt.localeCompare(a.updatedAt));
  } catch (error) {
    console.warn('Não foi possível ler campanhas ativas do Firestore.', error);
    return [];
  }
}

// ============================================================================
// CONTATOS DO SITE (LGPD)
// Desde 29/12/2026 os formulários não gravam nada no banco: a mensagem vai direto para o
// WhatsApp da Novo Solo, aberta pelo próprio visitante. A coleção "leads" fica só com
// contatos antigos, que podem ser apagados pelo painel.
// ============================================================================

// ============================================================================
// ADMIN REALTIME SUBSCRIPTIONS (gated on authReady && isAdmin)
// ============================================================================

export function subscribeAllPropertiesAdmin(
  onData: (items: ManagedPropertyRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'properties'), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToManagedProperty(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, 'properties');
    }
  );
}

export function subscribeCampaignsAdmin(
  onData: (items: CampaignRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'campaigns'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToCampaign(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.priority - a.priority || b.updatedAt.localeCompare(a.updatedAt));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, 'campaigns');
    }
  );
}

export function subscribeLeadsAdmin(
  onData: (items: LeadRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'leads'), limit(200));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToLead(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, 'leads');
    }
  );
}

export function subscribeAdminsList(
  onData: (items: AdminUserRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  // Duas listas: contas antigas liberadas por código UID ("admins") e contas liberadas
  // pelo e-mail Google ("adminEmails"). O painel mostra as duas juntas.
  let byUid: AdminUserRecord[] = [];
  let byEmail: AdminUserRecord[] = [];
  const emit = () =>
    onData([...byEmail, ...byUid].sort((x, y) => y.createdAt.localeCompare(x.createdAt)));
  const fail = (error: Error, path: string) => {
    if (onError) onError(error);
    else handleFirestoreError(error, OperationType.LIST, path);
  };

  const unsubUid = onSnapshot(
    query(collection(db, 'admins'), limit(50)),
    (snapshot) => {
      byUid = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          uid: String(data.uid ?? d.id),
          email: String(data.email ?? ''),
          name: String(data.name ?? ''),
          role: 'admin' as const,
          addedBy: String(data.addedBy ?? ''),
          createdAt: toIsoDate(data.createdAt),
        };
      });
      emit();
    },
    (error) => fail(error, 'admins')
  );

  const unsubEmail = onSnapshot(
    query(collection(db, 'adminEmails'), limit(50)),
    (snapshot) => {
      byEmail = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          uid: '',
          email: String(data.email ?? d.id),
          name: String(data.name ?? ''),
          role: 'admin' as const,
          addedBy: String(data.addedBy ?? ''),
          createdAt: toIsoDate(data.createdAt),
          byEmail: true,
        };
      });
      emit();
    },
    (error) => fail(error, 'adminEmails')
  );

  return () => {
    unsubUid();
    unsubEmail();
  };
}

// ============================================================================
// ADMIN CRUD: PROPERTIES
// ============================================================================

export interface PropertyFormPayload {
  id?: string;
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
}

export async function savePropertyAdmin(payload: PropertyFormPayload): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Autenticação administrativa necessária.');

  const isEdit = Boolean(payload.id);
  const docId = payload.id || createValidDocId('prop');
  const path = `properties/${docId}`;

  const cleanNumber = (val: number | null | undefined): number | null => {
    if (val === null || val === undefined || Number.isNaN(val) || val < 0) return null;
    return Number(val);
  };

  const baseData: Record<string, unknown> = {
    slug: slugifyText(payload.slug || payload.title),
    referenceCode: sanitizeReferenceCode(payload.referenceCode),
    title: payload.title.trim().slice(0, 140),
    purpose: payload.purpose,
    category: payload.category,
    city: payload.city.trim().slice(0, 80),
    neighborhood: payload.neighborhood.trim().slice(0, 80),
    regionNote: payload.regionNote.trim().slice(0, 400),
    locationDisclosure: (
      payload.locationDisclosure.trim() ||
      'Endereço exato informado mediante agendamento de visita acompanhada com a Novo Solo.'
    ).slice(0, 300),
    price: cleanNumber(payload.price),
    priceLabel: payload.priceLabel.trim().slice(0, 40),
    condominiumFee: cleanNumber(payload.condominiumFee),
    areaTotal: Math.max(1, Math.min(10000000, Number(payload.areaTotal) || 1)),
    areaBuilt: cleanNumber(payload.areaBuilt),
    bedrooms: cleanNumber(payload.bedrooms),
    suites: cleanNumber(payload.suites),
    bathrooms: cleanNumber(payload.bathrooms),
    parkingSpaces: cleanNumber(payload.parkingSpaces),
    landPurpose: payload.landPurpose || '',
    frontageMeters: cleanNumber(payload.frontageMeters),
    topography: payload.topography.trim().slice(0, 160),
    zoningNote: payload.zoningNote.trim().slice(0, 200),
    commercialRooms: cleanNumber(payload.commercialRooms),
    ceilingHeight: payload.ceilingHeight.trim().slice(0, 120),
    summary: payload.summary.trim().slice(0, 400),
    description: payload.description.trim().slice(0, 4000),
    features: sanitizeStringList(payload.features, 20),
    commercialNotes: sanitizeStringList(payload.commercialNotes, 10),
    imageUrls: sanitizeImageUrls(payload.imageUrls),
    featured: Boolean(payload.featured),
    published: Boolean(payload.published),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isEdit) {
      await updateDoc(doc(db, 'properties', docId), baseData);
    } else {
      await setDoc(doc(db, 'properties', docId), {
        ...baseData,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }
    invalidateLivePropertiesCache();
    return docId;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function togglePropertyFlagsAdmin(
  id: string,
  patch: { published?: boolean; featured?: boolean }
): Promise<void> {
  const path = `properties/${id}`;
  try {
    await updateDoc(doc(db, 'properties', id), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
    invalidateLivePropertiesCache();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePropertyAdmin(id: string): Promise<void> {
  const path = `properties/${id}`;
  try {
    await deleteDoc(doc(db, 'properties', id));
    invalidateLivePropertiesCache();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Importação explícita (acionada somente pelo clique do administrador) de até 8
 * imóveis base como rascunhos/publicados iniciais para edição rápida no painel.
 */
export async function seedDemoPropertiesOnceAdmin(publishImmediately = false): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Autenticação administrativa necessária.');

  const batch = DEMO_PROPERTIES.slice(0, 8);
  let created = 0;

  for (const demo of batch) {
    const docId = `seed_${demo.id}`.replace(/[^a-zA-Z0-9_-]/g, '_');
    const path = `properties/${docId}`;
    try {
      await setDoc(doc(db, 'properties', docId), {
        slug: slugifyText(demo.slug),
        referenceCode: sanitizeReferenceCode(demo.referenceCode),
        title: demo.title.slice(0, 140),
        purpose: demo.purpose,
        category: demo.category,
        city: demo.city.slice(0, 80),
        neighborhood: demo.neighborhood.slice(0, 80),
        regionNote: demo.regionNote.slice(0, 400),
        locationDisclosure: demo.locationDisclosure.slice(0, 300),
        price: demo.price ?? null,
        priceLabel: (demo.priceLabel ?? '').slice(0, 40),
        condominiumFee: demo.condominiumFee ?? null,
        areaTotal: Math.max(1, demo.areaTotal),
        areaBuilt: demo.areaBuilt ?? null,
        bedrooms: demo.bedrooms ?? null,
        suites: demo.suites ?? null,
        bathrooms: demo.bathrooms ?? null,
        parkingSpaces: demo.parkingSpaces ?? null,
        landPurpose: demo.landPurpose ?? '',
        frontageMeters: demo.frontageMeters ?? null,
        topography: (demo.topography ?? '').slice(0, 160),
        zoningNote: (demo.zoningNote ?? '').slice(0, 200),
        commercialRooms: demo.commercialRooms ?? null,
        ceilingHeight: (demo.ceilingHeight ?? '').slice(0, 120),
        summary: demo.summary.slice(0, 400),
        description: demo.description.slice(0, 4000),
        features: sanitizeStringList(demo.features, 20),
        commercialNotes: sanitizeStringList(demo.commercialNotes, 10),
        imageUrls: sanitizeImageUrls(demo.images.map((img) => img.url)),
        featured: Boolean(demo.featured),
        published: publishImmediately,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  invalidateLivePropertiesCache();
  return created;
}

// ============================================================================
// ADMIN CRUD: CAMPAIGNS
// ============================================================================

export interface CampaignFormPayload {
  id?: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaTarget: string;
  highlightCity: string;
  validUntil: string;
  active: boolean;
  priority: number;
}

export async function saveCampaignAdmin(payload: CampaignFormPayload): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Autenticação administrativa necessária.');

  const isEdit = Boolean(payload.id);
  const docId = payload.id || createValidDocId('camp');
  const path = `campaigns/${docId}`;

  const baseData: Record<string, unknown> = {
    eyebrow: payload.eyebrow.trim().slice(0, 60),
    title: payload.title.trim().slice(0, 120),
    description: payload.description.trim().slice(0, 600),
    ctaLabel: payload.ctaLabel.trim().slice(0, 50),
    ctaTarget: payload.ctaTarget.trim().slice(0, 240),
    highlightCity: payload.highlightCity.trim().slice(0, 80),
    validUntil: payload.validUntil.trim().slice(0, 40),
    active: Boolean(payload.active),
    priority: Math.max(0, Math.min(100, Number(payload.priority) || 10)),
    updatedAt: serverTimestamp(),
  };

  try {
    if (isEdit) {
      await updateDoc(doc(db, 'campaigns', docId), baseData);
    } else {
      await setDoc(doc(db, 'campaigns', docId), {
        ...baseData,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleCampaignActiveAdmin(id: string, active: boolean): Promise<void> {
  const path = `campaigns/${id}`;
  try {
    await updateDoc(doc(db, 'campaigns', id), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCampaignAdmin(id: string): Promise<void> {
  const path = `campaigns/${id}`;
  try {
    await deleteDoc(doc(db, 'campaigns', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// ADMIN CRUD: SITE SETTINGS
// ============================================================================

export async function saveSiteSettingsAdmin(settings: SiteSettingsRecord): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Autenticação administrativa necessária.');

  const path = 'siteSettings/public';
  const payload = {
    whatsappNumber: settings.whatsappNumber.replace(/\D/g, '').slice(0, 24),
    phoneDisplay: settings.phoneDisplay.trim().slice(0, 40),
    contactEmail: settings.contactEmail.trim().slice(0, 160),
    creci: settings.creci.trim().slice(0, 60),
    responsibleName: settings.responsibleName.trim().slice(0, 120),
    officeAddress: settings.officeAddress.trim().slice(0, 240),
    officeHours: settings.officeHours.trim().slice(0, 120),
    logoUrl: settings.logoUrl.trim().startsWith('data:') ? '' : settings.logoUrl.trim().slice(0, 500),
    instagramUrl: settings.instagramUrl.trim().slice(0, 300),
    facebookUrl: settings.facebookUrl.trim().slice(0, 300),
    linkedinUrl: settings.linkedinUrl.trim().slice(0, 300),
    youtubeUrl: settings.youtubeUrl.trim().slice(0, 300),
    aboutLeaderBio: settings.aboutLeaderBio.trim().slice(0, 2000),
    aboutLeaderPhotoUrl: settings.aboutLeaderPhotoUrl.trim().startsWith('data:')
      ? ''
      : settings.aboutLeaderPhotoUrl.trim().slice(0, 500),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'siteSettings', 'public'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ============================================================================
// ADMIN CRUD: LEADS
// ============================================================================

export async function updateLeadAdmin(
  id: string,
  status: LeadStatus,
  adminNotes: string
): Promise<void> {
  const path = `leads/${id}`;
  try {
    await updateDoc(doc(db, 'leads', id), {
      status,
      adminNotes: adminNotes.trim().slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLeadAdmin(id: string): Promise<void> {
  const path = `leads/${id}`;
  try {
    await deleteDoc(doc(db, 'leads', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// ADMIN CRUD: TEAM / ADMIN USERS
// ============================================================================

export async function addAdminUser(input: {
  uid: string;
  email: string;
  name: string;
}): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid) throw new Error('Autenticação administrativa necessária.');

  const cleanUid = input.uid.trim();
  if (!/^[a-zA-Z0-9_-]{4,128}$/.test(cleanUid)) {
    throw new Error('O UID informado não é válido.');
  }

  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: input.email.trim().slice(0, 160),
      name: input.name.trim().slice(0, 120),
      role: 'admin',
      addedBy: currentUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/** Libera o painel para uma conta Google só pelo e-mail (a pessoa só precisa entrar com o Google). */
export async function addAdminEmail(input: { email: string; name: string }): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid) throw new Error('Autenticação administrativa necessária.');
  const email = input.email.trim().toLowerCase();
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email) || email.length > 160) {
    throw new Error('E-mail inválido.');
  }
  const path = `adminEmails/${email}`;
  try {
    await setDoc(doc(db, 'adminEmails', email), {
      email,
      name: input.name.trim().slice(0, 120),
      role: 'admin',
      addedBy: currentUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminEmail(email: string): Promise<void> {
  const id = email.trim().toLowerCase();
  const path = `adminEmails/${id}`;
  try {
    await deleteDoc(doc(db, 'adminEmails', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function removeAdminUser(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
