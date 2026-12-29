import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { siteConfig, SocialLinkConfig } from '../config/siteConfig';
import { db } from '../firebase';
import { SiteSettingsRecord } from '../types/admin';
import { safeExternalUrl } from '../utils/safeUrl';

export interface ResolvedSiteSettings extends SiteSettingsRecord {
  socialLinks: SocialLinkConfig[];
}

interface SiteSettingsContextValue {
  settings: ResolvedSiteSettings;
  loaded: boolean;
  refreshSettings: () => Promise<void>;
  applyLocalSettings: (next: SiteSettingsRecord) => void;
  buildWhatsAppLink: (message: string) => string | null;
}

const DEFAULT_SETTINGS: SiteSettingsRecord = {
  whatsappNumber: siteConfig.contact.whatsappNumber,
  phoneDisplay: siteConfig.contact.phoneDisplay,
  contactEmail: siteConfig.contact.email,
  creci: siteConfig.institutional.creci,
  responsibleName: siteConfig.institutional.responsibleName,
  officeAddress: siteConfig.contact.officeAddress,
  officeHours: siteConfig.contact.officeHours,
  logoUrl: siteConfig.brand.logoUrl,
  instagramUrl: siteConfig.socialLinks.find((s) => s.id === 'instagram')?.url ?? '',
  facebookUrl: siteConfig.socialLinks.find((s) => s.id === 'facebook')?.url ?? '',
  linkedinUrl: siteConfig.socialLinks.find((s) => s.id === 'linkedin')?.url ?? '',
  youtubeUrl: siteConfig.socialLinks.find((s) => s.id === 'youtube')?.url ?? '',
  aboutLeaderBio: '',
  aboutLeaderPhotoUrl: '',
};

const SiteSettingsContext = createContext<SiteSettingsContextValue | null>(null);

function sanitizeDigits(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [rawSettings, setRawSettings] = useState<SiteSettingsRecord>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  const refreshSettings = useCallback(async () => {
    try {
      const snap = await getDoc(doc(db, 'siteSettings', 'public'));
      if (snap.exists()) {
        const data = snap.data() as Partial<SiteSettingsRecord>;
        setRawSettings({
          whatsappNumber: sanitizeDigits(data.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber),
          phoneDisplay: (data.phoneDisplay ?? DEFAULT_SETTINGS.phoneDisplay).trim(),
          contactEmail: (data.contactEmail ?? DEFAULT_SETTINGS.contactEmail).trim(),
          creci: (data.creci ?? DEFAULT_SETTINGS.creci).trim(),
          responsibleName: (data.responsibleName ?? DEFAULT_SETTINGS.responsibleName).trim(),
          officeAddress: (data.officeAddress ?? DEFAULT_SETTINGS.officeAddress).trim(),
          officeHours: (data.officeHours ?? DEFAULT_SETTINGS.officeHours).trim(),
          logoUrl: (data.logoUrl ?? DEFAULT_SETTINGS.logoUrl).trim(),
          instagramUrl: (data.instagramUrl ?? DEFAULT_SETTINGS.instagramUrl).trim(),
          facebookUrl: (data.facebookUrl ?? DEFAULT_SETTINGS.facebookUrl).trim(),
          linkedinUrl: (data.linkedinUrl ?? DEFAULT_SETTINGS.linkedinUrl).trim(),
          youtubeUrl: (data.youtubeUrl ?? DEFAULT_SETTINGS.youtubeUrl).trim(),
          aboutLeaderBio: (data.aboutLeaderBio ?? '').trim(),
          aboutLeaderPhotoUrl: (data.aboutLeaderPhotoUrl ?? '').trim(),
        });
      }
    } catch {
      // Mantém padrões seguros caso a leitura pública inicial falhe por rede
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  const applyLocalSettings = useCallback((next: SiteSettingsRecord) => {
    setRawSettings({
      ...next,
      whatsappNumber: sanitizeDigits(next.whatsappNumber || DEFAULT_SETTINGS.whatsappNumber),
    });
  }, []);

  const settings = useMemo<ResolvedSiteSettings>(() => {
    const socialLinks: SocialLinkConfig[] = [
      { id: 'instagram' as const, label: 'Instagram', url: safeExternalUrl(rawSettings.instagramUrl) },
      { id: 'facebook' as const, label: 'Facebook', url: safeExternalUrl(rawSettings.facebookUrl) },
      { id: 'linkedin' as const, label: 'LinkedIn', url: safeExternalUrl(rawSettings.linkedinUrl) },
      { id: 'youtube' as const, label: 'YouTube', url: safeExternalUrl(rawSettings.youtubeUrl) },
    ].filter((s) => s.url.length > 0);

    return {
      ...rawSettings,
      // Imagens vindas do painel: só endereços http(s) válidos.
      logoUrl: safeExternalUrl(rawSettings.logoUrl) || (rawSettings.logoUrl.startsWith('/') ? rawSettings.logoUrl : ''),
      aboutLeaderPhotoUrl:
        safeExternalUrl(rawSettings.aboutLeaderPhotoUrl) ||
        (rawSettings.aboutLeaderPhotoUrl.startsWith('/') ? rawSettings.aboutLeaderPhotoUrl : ''),
      socialLinks,
    };
  }, [rawSettings]);

  const buildWhatsAppLink = useCallback(
    (message: string): string | null => {
      const digits = sanitizeDigits(settings.whatsappNumber);
      if (!digits) return null;
      return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    },
    [settings.whatsappNumber]
  );

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        loaded,
        refreshSettings,
        applyLocalSettings,
        buildWhatsAppLink,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error('useSiteSettings must be used inside SiteSettingsProvider');
  }
  return ctx;
}
