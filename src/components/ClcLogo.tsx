import { useEffect, useState } from 'react';
import { useSiteSettings } from '../context/SiteSettingsContext';

interface ClcLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

/**
 * Logotipo institucional da Novo Solo.
 * - Caso uma imagem oficial seja configurada no Painel Administrativo ou em VITE_CLC_LOGO_URL,
 *   renderiza diretamente essa imagem.
 * - Caso contrário, mostra o símbolo da marca (paisagem com casa e sol, sem fundo, em
 *   public/brand/novo-solo-simbolo.png) ao lado do nome NOVO SOLO em fonte serifada.
 */
export function ClcLogo({ variant = 'dark', compact = false, className = '' }: ClcLogoProps) {
  const { settings } = useSiteSettings();
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [settings.logoUrl]);

  if (settings.logoUrl && !imgError) {
    return (
      <img
        src={settings.logoUrl}
        alt="Novo Solo"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${compact ? 'h-9' : 'h-11'} w-auto object-contain ${className}`}
      />
    );
  }

  const nameColor = variant === 'light' ? '#FCF5EE' : '#4A2D14';
  const sloganColor = variant === 'light' ? '#EBC79A' : '#8F5A22';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src="/brand/novo-solo-simbolo.png"
        alt=""
        aria-hidden="true"
        width={344}
        height={192}
        className={`${compact ? 'h-8' : 'h-10'} w-auto shrink-0`}
      />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className="font-serif text-[22px] font-semibold tracking-[0.12em] uppercase"
            style={{ color: nameColor }}
          >
            Novo Solo
          </span>
          <span
            className="mt-1 hidden font-serif text-[11px] italic tracking-[0.02em] sm:block"
            style={{ color: sloganColor }}
          >
            Semeando novos lares, novas histórias.
          </span>
        </span>
      )}
    </span>
  );
}
