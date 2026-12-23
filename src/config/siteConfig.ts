/**
 * Configurações institucionais e comerciais da CLC Imobiliária.
 * Nenhum número de telefone, CRECI, endereço ou rede social é inventado:
 * todos os canais externos são controlados por variáveis de ambiente (VITE_*)
 * e permanecem ocultos até serem oficialmente preenchidos.
 */

const readEnv = (key: string): string => {
  const value = (import.meta.env as Record<string, string | undefined>)[key];
  return typeof value === 'string' ? value.trim() : '';
};

const sanitizeDigits = (raw: string): string => raw.replace(/\D/g, '');

export interface SocialLinkConfig {
  id: 'instagram' | 'facebook' | 'linkedin' | 'youtube';
  label: string;
  url: string;
}

export const siteConfig = {
  brand: {
    name: 'CLC Imobiliária',
    slogan: 'Novos endereços. Novos caminhos.',
    logoUrl: readEnv('VITE_CLC_LOGO_URL'),
  },
  contact: {
    // WhatsApp oficial passado pelo Will em 23/12/2026. O painel (Configurações) ou a variável
    // VITE_WHATSAPP_NUMBER podem trocar; deixar o campo do painel vazio volta para este número.
    whatsappNumber: sanitizeDigits(readEnv('VITE_WHATSAPP_NUMBER') || '5511947074843'),
    phoneDisplay: readEnv('VITE_PHONE_DISPLAY'),
    email: readEnv('VITE_CONTACT_EMAIL'),
    officeAddress: readEnv('VITE_OFFICE_ADDRESS'),
    officeHours: readEnv('VITE_OFFICE_HOURS'),
    formEndpoint: readEnv('VITE_FORM_ENDPOINT'),
  },
  institutional: {
    creci: readEnv('VITE_CRECI'),
    responsibleName: readEnv('VITE_RESPONSIBLE_NAME'),
  },
  data: {
    provider: (readEnv('VITE_DATA_PROVIDER') || 'demo') as 'demo' | 'firebase' | 'crm',
    isDemoMode: (readEnv('VITE_DATA_PROVIDER') || 'demo') === 'demo',
  },
  region: {
    primaryCities: ['Franco da Rocha', 'Caieiras', 'Francisco Morato', 'Jundiaí'] as const,
    areaLabel: 'Região da Bacia do Juqueri e municípios próximos',
    state: 'SP',
  },
  socialLinks: [
    { id: 'instagram' as const, label: 'Instagram', url: readEnv('VITE_INSTAGRAM_URL') },
    { id: 'facebook' as const, label: 'Facebook', url: readEnv('VITE_FACEBOOK_URL') },
    { id: 'linkedin' as const, label: 'LinkedIn', url: readEnv('VITE_LINKEDIN_URL') },
    { id: 'youtube' as const, label: 'YouTube', url: readEnv('VITE_YOUTUBE_URL') },
  ].filter((item) => item.url.length > 0) as SocialLinkConfig[],
};

export function buildWhatsAppUrl(message: string): string | null {
  if (!siteConfig.contact.whatsappNumber) {
    return null;
  }
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encoded}`;
}

export function formatCurrencyBRL(value?: number | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return 'Valor sob consulta';
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatArea(area?: number | null): string {
  if (area === undefined || area === null) return '';
  return `${new Intl.NumberFormat('pt-BR').format(area)} m²`;
}
