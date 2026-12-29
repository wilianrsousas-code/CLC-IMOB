/**
 * Fotos dos imóveis guardadas no próprio banco do site (Firestore), sem serviço extra.
 *
 * Por que assim: o projeto está no pacote Starter do Google AI Studio, que não tem espaço
 * de arquivos (Cloud Storage). Então cada foto vira um texto (data URL JPEG) num documento
 * da coleção "propertyPhotos". O anúncio guarda só a referência "fs:<id>".
 *
 * Cada foto gera dois documentos:
 *   <id>    versão grande (até 1600 px), usada na página do imóvel
 *   <id>_t  miniatura (até 640 px), usada nos cartões e na lista
 * Isso economiza o limite mensal de tráfego do pacote grátis (10 GB/mês).
 */
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export const STORED_PHOTO_PREFIX = 'fs:';
const COLLECTION = 'propertyPhotos';
/** Limite de texto aceito pelas regras do banco (documento do Firestore tem teto de 1 MB). */
const MAX_DATA_LENGTH = 900_000;

export type PhotoVariant = 'full' | 'thumb';

export function isStoredPhoto(url: string | null | undefined): boolean {
  return typeof url === 'string' && url.startsWith(STORED_PHOTO_PREFIX);
}

function photoId(ref: string): string {
  return ref.slice(STORED_PHOTO_PREFIX.length);
}

// Cache em memória: a mesma foto não é baixada duas vezes na mesma visita.
const cache = new Map<string, Promise<string>>();

async function readPhoto(id: string): Promise<string> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  const data = snap.exists() ? snap.data().data : '';
  return typeof data === 'string' && data.startsWith('data:image/') ? data : '';
}

/** Devolve o data URL da foto ("" se não existir). A miniatura cai para a grande se faltar. */
export function loadStoredPhoto(ref: string, variant: PhotoVariant = 'full'): Promise<string> {
  const id = photoId(ref);
  const key = `${id}:${variant}`;
  let pending = cache.get(key);
  if (!pending) {
    pending = (async () => {
      if (variant === 'thumb') {
        const thumb = await readPhoto(`${id}_t`).catch(() => '');
        if (thumb) return thumb;
      }
      return readPhoto(id).catch(() => '');
    })();
    cache.set(key, pending);
  }
  return pending;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('formato'));
    };
    img.src = url;
  });
}

/** Redimensiona e comprime em JPEG até caber no limite. */
function encode(img: HTMLImageElement, maxSide: number, maxLength: number): string {
  let side = maxSide;
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    for (const quality of [0.82, 0.72, 0.6]) {
      const data = canvas.toDataURL('image/jpeg', quality);
      if (data.length <= maxLength) return data;
    }
    side = Math.round(side * 0.8);
  }
  throw new Error('grande');
}

function newPhotoId(): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `ph_${Date.now()}_${rand}`;
}

/**
 * Prepara a foto no aparelho (diminui e comprime) e grava no banco.
 * Devolve a referência "fs:<id>" para guardar no anúncio.
 */
export async function uploadPropertyPhoto(file: File): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('login');
  if (!file.type.startsWith('image/')) throw new Error('formato');

  const img = await loadImage(file);
  const full = encode(img, 1600, MAX_DATA_LENGTH);
  const thumb = encode(img, 640, 120_000);

  const id = newPhotoId();
  const base = { createdBy: uid, createdAt: serverTimestamp() };
  await setDoc(doc(db, COLLECTION, id), { ...base, kind: 'full', data: full });
  await setDoc(doc(db, COLLECTION, `${id}_t`), { ...base, kind: 'thumb', data: thumb });
  cache.set(`${id}:full`, Promise.resolve(full));
  cache.set(`${id}:thumb`, Promise.resolve(thumb));
  return `${STORED_PHOTO_PREFIX}${id}`;
}

/** Apaga as duas versões de uma foto guardada no banco. Erros são ignorados. */
export async function deleteStoredPhoto(ref: string): Promise<void> {
  if (!isStoredPhoto(ref)) return;
  const id = photoId(ref);
  await Promise.allSettled([
    deleteDoc(doc(db, COLLECTION, id)),
    deleteDoc(doc(db, COLLECTION, `${id}_t`)),
  ]);
  cache.delete(`${id}:full`);
  cache.delete(`${id}:thumb`);
}

export function photoErrorMessage(error: unknown): string {
  const code = error instanceof Error ? error.message : '';
  if (code === 'formato') {
    return 'Não consegui abrir essa imagem. Use uma foto em JPG ou PNG (no iPhone, a galeria já converte sozinha).';
  }
  if (code === 'grande') return 'A foto é grande demais mesmo depois de reduzida. Tente outra.';
  if (code === 'login') return 'Entre de novo no painel para enviar fotos.';
  return 'Não foi possível enviar a foto agora. Confira a internet e tente de novo.';
}
