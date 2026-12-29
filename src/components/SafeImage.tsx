import { useEffect, useState } from 'react';
import { isStoredPhoto, loadStoredPhoto, PhotoVariant } from '../services/photoStore';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
  /** Fotos guardadas no banco: 'thumb' para cartões, 'full' para a página do imóvel. */
  variant?: PhotoVariant;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Novo Solo',
  loading = 'lazy',
  variant = 'full',
}: SafeImageProps) {
  // Foto guardada no banco ("fs:..."): busca o conteúdo antes de mostrar.
  const stored = isStoredPhoto(src);
  const [resolved, setResolved] = useState<{ ref: string; url: string } | null>(null);
  useEffect(() => {
    if (!stored) return;
    let active = true;
    loadStoredPhoto(src, variant).then((url) => {
      if (active) setResolved({ ref: src, url });
    });
    return () => {
      active = false;
    };
  }, [src, stored, variant]);
  const realSrc = stored ? (resolved?.ref === src ? resolved.url : '') : src;
  const loadingStored = stored && resolved?.ref !== src;

  // Guarda qual endereço falhou: ao trocar de foto (galeria), a nova volta a ser tentada.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc !== null && failedSrc === src;

  if (loadingStored) {
    return <div role="img" aria-label={alt} className={`animate-pulse bg-[#F4EADC] ${className}`} />;
  }

  if (failed || !realSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F4EADC] via-[#FCF5EE] to-[#EBC79A]/40 p-6 text-center ${className}`}
      >
        <Building2 className="h-8 w-8 text-[#8F5A22]" strokeWidth={1.4} />
        <span className="mt-2 font-serif text-lg text-[#3B2614]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={realSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={loading === 'eager' ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
