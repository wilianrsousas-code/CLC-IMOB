import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Novo Solo',
  loading = 'lazy',
}: SafeImageProps) {
  // Guarda qual endereço falhou: ao trocar de foto (galeria), a nova volta a ser tentada.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc !== null && failedSrc === src;

  if (failed || !src) {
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
      src={src}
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
