import { useEffect, useState } from 'react';
import { useSiteSettings } from '../context/SiteSettingsContext';

interface ClcLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

/**
 * Logotipo institucional da CLC Imobiliária.
 * - Caso a imagem oficial seja configurada no Painel Administrativo ou em VITE_CLC_LOGO_URL,
 *   renderiza diretamente a imagem oficial sem alterações.
 * - Caso contrário, apresenta o emblema arquitetônico dourado (#C9A03B) com as iniciais CLC,
 *   telhado, janela e linhas curvas.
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
        alt="CLC Imobiliária"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${compact ? 'h-9' : 'h-11'} w-auto object-contain ${className}`}
      />
    );
  }

  const subtextColor = variant === 'light' ? '#FAF6EF' : '#222222';
  const goldPrimary = '#C9A03B';
  const goldChampagne = '#E5CCA0';

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        width={compact ? 46 : 54}
        height={compact ? 40 : 46}
        viewBox="0 0 112 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="clcGoldGrad" x1="12" y1="8" x2="100" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={goldChampagne} />
            <stop offset="48%" stopColor={goldPrimary} />
            <stop offset="100%" stopColor="#A6822A" />
          </linearGradient>
        </defs>

        {/* Telhado arquitetônico em linha refinada */}
        <path
          d="M16 40L56 12L96 40"
          stroke="url(#clcGoldGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M28 36L56 16.5L84 36"
          stroke="url(#clcGoldGrad)"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.72"
        />

        {/* Janela arquitetônica sob a cumeeira */}
        <rect
          x="50"
          y="25.5"
          width="12"
          height="12"
          rx="1"
          stroke="url(#clcGoldGrad)"
          strokeWidth="1.6"
        />
        <line x1="56" y1="25.5" x2="56" y2="37.5" stroke="url(#clcGoldGrad)" strokeWidth="1.2" />
        <line x1="50" y1="31.5" x2="62" y2="31.5" stroke="url(#clcGoldGrad)" strokeWidth="1.2" />

        {/* Iniciais CLC em dourado com tipografia serifada editorial */}
        <text
          x="56"
          y="69"
          textAnchor="middle"
          fill="url(#clcGoldGrad)"
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            fontWeight: 600,
            fontSize: '33px',
            letterSpacing: '0.1em',
          }}
        >
          CLC
        </text>

        {/* Linhas curvas arquitetônicas de base */}
        <path
          d="M14 78C34 86.5 78 86.5 98 78"
          stroke="url(#clcGoldGrad)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M26 85C42 90 70 90 86 85"
          stroke="url(#clcGoldGrad)"
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className="font-serif text-[21px] font-semibold tracking-[0.14em]"
            style={{ color: goldPrimary }}
          >
            CLC
          </span>
          <span
            className="mt-0.5 text-[9.5px] font-medium tracking-[0.26em] uppercase"
            style={{ color: subtextColor }}
          >
            Imobiliária
          </span>
        </span>
      )}
    </span>
  );
}
