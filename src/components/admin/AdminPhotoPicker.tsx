import React, { useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { SafeImage } from '../SafeImage';
import { photoErrorMessage, uploadPropertyPhoto } from '../../services/photoStore';

export const MAX_PHOTOS = 10;

interface AdminPhotoPickerProps {
  /** Fotos do anúncio, na ordem em que aparecem no site (a primeira é a capa). */
  value: string[];
  onChange: (next: string[]) => void;
  /** Avisado de cada foto nova enviada, para o painel poder limpar se o cadastro for cancelado. */
  onUploaded?: (ref: string) => void;
}

/**
 * Campo de fotos do painel: escolher da galeria ou tirar na hora (celular ou computador).
 * Cada foto é diminuída no próprio aparelho antes de ir para o banco.
 */
export function AdminPhotoPicker({ value, onChange, onUploaded }: AdminPhotoPickerProps) {
  const galleryInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState('');

  const remaining = MAX_PHOTOS - value.length;

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files: File[] = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;
    setError('');
    const accepted = files.slice(0, Math.max(0, remaining));
    if (files.length > accepted.length) {
      setError(`Cada imóvel aceita até ${MAX_PHOTOS} fotos. Enviei só as primeiras.`);
    }
    let current = [...value];
    for (const file of accepted) {
      setBusy((n) => n + 1);
      try {
        const ref = await uploadPropertyPhoto(file);
        current = [...current, ref];
        onChange(current);
        onUploaded?.(ref);
      } catch (err) {
        setError(photoErrorMessage(err));
      } finally {
        setBusy((n) => n - 1);
      }
    }
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-[#3B2614]">
          Fotos do imóvel ({value.length}/{MAX_PHOTOS})
        </p>
        <p className="text-[11px] text-[#6B5B4B]">A primeira foto é a capa do anúncio.</p>
      </div>

      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {value.map((url, index) => (
            <li key={`${url}-${index}`} className="border border-[#E8DDCD] bg-[#FFFFFF]">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F4EADC]">
                <SafeImage
                  src={url}
                  alt={`Foto ${index + 1} do imóvel`}
                  variant="thumb"
                  className="h-full w-full object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-1.5 top-1.5 bg-[#3B2614] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#FFFFFF]">
                    Capa
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1 p-1.5">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label={`Mover foto ${index + 1} para antes`}
                    className="flex h-9 w-9 items-center justify-center border border-[#E8DDCD] text-[#3B2614] disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={index === value.length - 1}
                    aria-label={`Mover foto ${index + 1} para depois`}
                    className="flex h-9 w-9 items-center justify-center border border-[#E8DDCD] text-[#3B2614] disabled:opacity-30"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Tirar a foto ${index + 1} do anúncio`}
                  className="flex h-9 w-9 items-center justify-center border border-[#E8DDCD] text-[#8B2E2E] hover:border-[#8B2E2E]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => galleryInput.current?.click()}
          disabled={remaining <= 0 || busy > 0}
          className="inline-flex min-h-[44px] items-center gap-2 bg-[#3B2614] px-4 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#4A3626] disabled:opacity-50"
        >
          <ImagePlus className="h-4 w-4 text-[#EBC79A]" aria-hidden="true" />
          <span>Escolher da galeria</span>
        </button>
        <button
          type="button"
          onClick={() => cameraInput.current?.click()}
          disabled={remaining <= 0 || busy > 0}
          className="inline-flex min-h-[44px] items-center gap-2 border border-[#3B2614] px-4 text-xs font-semibold uppercase tracking-[0.1em] text-[#3B2614] hover:bg-[#FCF5EE] disabled:opacity-50"
        >
          <Camera className="h-4 w-4" aria-hidden="true" />
          <span>Tirar foto agora</span>
        </button>
        {busy > 0 && (
          <span className="inline-flex items-center gap-2 text-xs text-[#5A4A3C]" role="status">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Enviando {busy} foto{busy > 1 ? 's' : ''}…
          </span>
        )}
      </div>

      {/* Campos de arquivo escondidos: os botões acima abrem a galeria ou a câmera. */}
      <input
        ref={galleryInput}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFiles}
        aria-hidden="true"
        tabIndex={-1}
      />
      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFiles}
        aria-hidden="true"
        tabIndex={-1}
      />

      {error && (
        <p role="alert" className="text-xs font-medium text-[#8B2E2E]">
          {error}
        </p>
      )}
      <p className="text-[11px] leading-relaxed text-[#6B5B4B]">
        As fotos são diminuídas no próprio aparelho antes de enviar, para carregar rápido e
        economizar espaço. Só são publicadas quando você salvar o imóvel.
      </p>
    </div>
  );
}
