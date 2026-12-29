import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Database,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { formatArea, formatCurrencyBRL } from '../../config/siteConfig';
import { MEDIA_ASSETS } from '../../data/demoProperties';
import { ALL_CITIES } from '../../data/regions';
import {
  deletePropertyAdmin,
  PropertyFormPayload,
  sanitizeReferenceCode,
  savePropertyAdmin,
  seedDemoPropertiesOnceAdmin,
  slugifyText,
  togglePropertyFlagsAdmin,
} from '../../services/firestoreService';
import { CATEGORY_LABELS, PURPOSE_LABELS } from '../../services/propertyRepository';
import { ManagedPropertyRecord } from '../../types/admin';
import { deleteStoredPhoto, isStoredPhoto } from '../../services/photoStore';
import { AdminPhotoPicker } from './AdminPhotoPicker';
import { LandPurpose, PropertyCategory, PropertyPurpose } from '../../types/property';

/**
 * Traduz o erro do banco em uma frase que diga o que fazer, com o motivo técnico no fim
 * (ajuda a descobrir o problema sem abrir o console do navegador).
 */
function describeSaveError(err: unknown): string {
  let raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed.error) raw = parsed.error;
  } catch {
    // mensagem já é texto simples
  }
  const lower = raw.toLowerCase();
  if (lower.includes('permission') || lower.includes('insufficient')) {
    return `O banco recusou o cadastro. Confira se todos os campos estão dentro dos limites e se você entrou com uma conta da equipe. Detalhe técnico: ${raw}`;
  }
  if (lower.includes('offline') || lower.includes('unavailable') || lower.includes('network')) {
    return 'Sem conexão com o banco agora. Confira a internet e tente de novo.';
  }
  if (lower.includes('exceeds') || lower.includes('too large') || lower.includes('maximum')) {
    return `O anúncio ficou grande demais para o banco. Tente com menos texto ou menos fotos. Detalhe técnico: ${raw}`;
  }
  return `Não foi possível salvar o imóvel. Detalhe técnico: ${raw}`;
}

const PRESET_GALLERY = [
  { label: 'Residência contemporânea', url: MEDIA_ASSETS.heroResidence },
  { label: 'Casa moderna', url: MEDIA_ASSETS.casaContemporanea },
  { label: 'Apartamento editorial', url: MEDIA_ASSETS.apartamentoEditorial },
  { label: 'Terreno em condomínio', url: MEDIA_ASSETS.terrenoCondominio },
  { label: 'Imóvel comercial', url: MEDIA_ASSETS.imovelComercial },
  { label: 'Lançamento residencial', url: MEDIA_ASSETS.lancamentoEmpreendimento },
];

interface AdminPropertiesTabProps {
  properties: ManagedPropertyRecord[];
}

interface EditorState {
  id?: string;
  title: string;
  referenceCode: string;
  slug: string;
  purpose: PropertyPurpose;
  category: PropertyCategory;
  city: string;
  neighborhood: string;
  price: string;
  priceLabel: string;
  condominiumFee: string;
  areaTotal: string;
  areaBuilt: string;
  bedrooms: string;
  suites: string;
  bathrooms: string;
  parkingSpaces: string;
  landPurpose: LandPurpose | '';
  frontageMeters: string;
  topography: string;
  zoningNote: string;
  commercialRooms: string;
  ceilingHeight: string;
  regionNote: string;
  locationDisclosure: string;
  summary: string;
  description: string;
  featuresText: string;
  commercialNotesText: string;
  imageUrlsText: string;
  featured: boolean;
  published: boolean;
}

function createEmptyEditor(): EditorState {
  const randomCode = `NS-${Math.floor(1000 + Math.random() * 9000)}`;
  return {
    title: '',
    referenceCode: randomCode,
    slug: '',
    purpose: 'venda',
    category: 'casa',
    city: 'Caieiras',
    neighborhood: '',
    price: '',
    priceLabel: '',
    condominiumFee: '',
    areaTotal: '150',
    areaBuilt: '',
    bedrooms: '3',
    suites: '1',
    bathrooms: '2',
    parkingSpaces: '2',
    landPurpose: '',
    frontageMeters: '',
    topography: '',
    zoningNote: '',
    commercialRooms: '',
    ceilingHeight: '',
    regionNote: '',
    locationDisclosure:
      'Endereço exato disponibilizado mediante agendamento de visita acompanhada com a Novo Solo.',
    summary: '',
    description: '',
    featuresText: 'Iluminação natural\nDocumentação em análise / pronta para visita',
    commercialNotesText:
      'Valores, disponibilidade e condições sujeitos à confirmação junto à Novo Solo.',
    imageUrlsText: MEDIA_ASSETS.casaContemporanea,
    featured: true,
    published: true,
  };
}

function recordToEditor(item: ManagedPropertyRecord): EditorState {
  return {
    id: item.id,
    title: item.title,
    referenceCode: item.referenceCode,
    slug: item.slug,
    purpose: item.purpose,
    category: item.category,
    city: item.city,
    neighborhood: item.neighborhood,
    price: item.price !== null ? String(item.price) : '',
    priceLabel: item.priceLabel,
    condominiumFee: item.condominiumFee !== null ? String(item.condominiumFee) : '',
    areaTotal: String(item.areaTotal),
    areaBuilt: item.areaBuilt !== null ? String(item.areaBuilt) : '',
    bedrooms: item.bedrooms !== null ? String(item.bedrooms) : '',
    suites: item.suites !== null ? String(item.suites) : '',
    bathrooms: item.bathrooms !== null ? String(item.bathrooms) : '',
    parkingSpaces: item.parkingSpaces !== null ? String(item.parkingSpaces) : '',
    landPurpose: item.landPurpose,
    frontageMeters: item.frontageMeters !== null ? String(item.frontageMeters) : '',
    topography: item.topography,
    zoningNote: item.zoningNote,
    commercialRooms: item.commercialRooms !== null ? String(item.commercialRooms) : '',
    ceilingHeight: item.ceilingHeight,
    regionNote: item.regionNote,
    locationDisclosure: item.locationDisclosure,
    summary: item.summary,
    description: item.description,
    featuresText: item.features.join('\n'),
    commercialNotesText: item.commercialNotes.join('\n'),
    imageUrlsText: item.imageUrls.join('\n'),
    featured: item.featured,
    published: item.published,
  };
}

function parseOptionalNumber(raw: string): number | null {
  const normalized = raw.replace(/[^\d.,]/g, '').replace(',', '.').trim();
  if (!normalized) return null;
  const num = Number(normalized);
  return Number.isNaN(num) || num < 0 ? null : num;
}

export function AdminPropertiesTab({ properties }: AdminPropertiesTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | 'publicados' | 'rascunhos'>('todos');
  const [editor, setEditor] = useState<EditorState | null>(null);
  // Fotos enviadas enquanto o formulário está aberto. Se o cadastro for cancelado, são apagadas
  // do banco para não ocupar espaço à toa.
  const sessionUploads = useRef<Set<string>>(new Set());

  const splitLines = (text: string) =>
    text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

  const originalImagesOf = (id?: string) =>
    (id ? properties.find((p) => p.id === id)?.imageUrls : undefined) ?? [];

  const closeEditor = () => {
    if (editor) {
      const original = new Set(originalImagesOf(editor.id));
      sessionUploads.current.forEach((ref) => {
        if (!original.has(ref)) void deleteStoredPhoto(ref);
      });
    }
    sessionUploads.current = new Set();
    setEditor(null);
  };
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return properties.filter((item) => {
      if (statusFilter === 'publicados' && !item.published) return false;
      if (statusFilter === 'rascunhos' && item.published) return false;
      if (!q) return true;
      return [item.title, item.referenceCode, item.city, item.neighborhood, item.category]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [properties, search, statusFilter]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    setFeedback(null);

    if (editor.title.trim().length < 4) {
      setFeedback({ type: 'err', text: 'Informe um título com pelo menos 4 caracteres.' });
      return;
    }
    if (editor.neighborhood.trim().length < 2) {
      setFeedback({ type: 'err', text: 'Informe o bairro do imóvel.' });
      return;
    }
    const areaTotalNum = parseOptionalNumber(editor.areaTotal);
    if (!areaTotalNum || areaTotalNum < 1) {
      setFeedback({ type: 'err', text: 'Informe a área total em m² (valor maior que zero).' });
      return;
    }
    if (editor.summary.trim().length < 4) {
      setFeedback({ type: 'err', text: 'Preencha um resumo curto (mínimo 4 caracteres).' });
      return;
    }
    if (editor.description.trim().length < 10) {
      setFeedback({ type: 'err', text: 'Preencha a descrição detalhada (mínimo 10 caracteres).' });
      return;
    }

    const imageUrls = editor.imageUrlsText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (imageUrls.some((url) => url.startsWith('data:'))) {
      setFeedback({
        type: 'err',
        text: 'Use URLs de imagem (https://...) ou escolha uma foto da galeria abaixo, sem colar código base64.',
      });
      return;
    }

    const payload: PropertyFormPayload = {
      id: editor.id,
      slug: slugifyText(editor.slug || `${editor.title}-${editor.city}`),
      referenceCode: sanitizeReferenceCode(editor.referenceCode),
      title: editor.title.trim(),
      purpose: editor.purpose,
      category: editor.category,
      city: editor.city.trim(),
      neighborhood: editor.neighborhood.trim(),
      regionNote: editor.regionNote.trim(),
      locationDisclosure: editor.locationDisclosure.trim(),
      price: parseOptionalNumber(editor.price),
      priceLabel:
        editor.priceLabel.trim() || (editor.purpose === 'locacao' ? '/ mês' : ''),
      condominiumFee: parseOptionalNumber(editor.condominiumFee),
      areaTotal: areaTotalNum,
      areaBuilt: parseOptionalNumber(editor.areaBuilt),
      bedrooms: editor.category === 'terreno' || editor.category === 'comercial' ? null : parseOptionalNumber(editor.bedrooms),
      suites: editor.category === 'terreno' || editor.category === 'comercial' ? null : parseOptionalNumber(editor.suites),
      bathrooms: editor.category === 'terreno' ? null : parseOptionalNumber(editor.bathrooms),
      parkingSpaces: editor.category === 'terreno' ? null : parseOptionalNumber(editor.parkingSpaces),
      landPurpose: editor.category === 'terreno' ? editor.landPurpose : '',
      frontageMeters: editor.category === 'terreno' ? parseOptionalNumber(editor.frontageMeters) : null,
      topography: editor.category === 'terreno' ? editor.topography.trim() : '',
      zoningNote: editor.category === 'terreno' ? editor.zoningNote.trim() : '',
      commercialRooms: editor.category === 'comercial' ? parseOptionalNumber(editor.commercialRooms) : null,
      ceilingHeight: editor.category === 'comercial' ? editor.ceilingHeight.trim() : '',
      summary: editor.summary.trim(),
      description: editor.description.trim(),
      features: editor.featuresText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      commercialNotes: editor.commercialNotesText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      imageUrls,
      featured: editor.featured,
      published: editor.published,
    };

    setSaving(true);
    try {
      await savePropertyAdmin(payload);
      // Fotos guardadas no banco que saíram do anúncio: apaga para liberar espaço.
      const kept = new Set(imageUrls);
      const candidates = new Set([...originalImagesOf(editor.id), ...sessionUploads.current]);
      candidates.forEach((ref) => {
        if (isStoredPhoto(ref) && !kept.has(ref)) void deleteStoredPhoto(ref);
      });
      sessionUploads.current = new Set();
      setEditor(null);
      setFeedback({
        type: 'ok',
        text: payload.id
          ? 'Imóvel atualizado e sincronizado com o site.'
          : 'Novo imóvel cadastrado no banco de dados com sucesso.',
      });
    } catch (err) {
      setFeedback({ type: 'err', text: describeSaveError(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (item: ManagedPropertyRecord) => {
    setFeedback(null);
    try {
      await togglePropertyFlagsAdmin(item.id, { published: !item.published });
    } catch {
      setFeedback({ type: 'err', text: 'Não foi possível alterar o status de publicação.' });
    }
  };

  const handleToggleFeatured = async (item: ManagedPropertyRecord) => {
    setFeedback(null);
    try {
      await togglePropertyFlagsAdmin(item.id, { featured: !item.featured });
    } catch {
      setFeedback({ type: 'err', text: 'Não foi possível alterar o destaque do imóvel.' });
    }
  };

  const handleDelete = async (id: string) => {
    setFeedback(null);
    try {
      const photos = originalImagesOf(id);
      await deletePropertyAdmin(id);
      photos.forEach((ref) => void deleteStoredPhoto(ref));
      setConfirmDeleteId(null);
      setFeedback({ type: 'ok', text: 'Imóvel removido do banco de dados.' });
    } catch {
      setFeedback({ type: 'err', text: 'Não foi possível excluir o imóvel.' });
    }
  };

  const handleSeedDemo = async () => {
    setSeeding(true);
    setFeedback(null);
    try {
      const count = await seedDemoPropertiesOnceAdmin(false);
      setFeedback({
        type: 'ok',
        text: `${count} imóveis base importados como rascunho. Edite cada um com fotos e dados reais e clique em Publicar.`,
      });
    } catch {
      setFeedback({ type: 'err', text: 'Erro ao importar imóveis base.' });
    } finally {
      setSeeding(false);
    }
  };

  const appendPresetImage = (url: string) => {
    if (!editor) return;
    const existing = editor.imageUrlsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (existing.includes(url)) return;
    setEditor({ ...editor, imageUrlsText: [...existing, url].join('\n') });
  };

  return (
    <div className="space-y-6">
      {/* Barra superior de ações */}
      <div className="flex flex-col gap-4 border border-[#E8DDCD] bg-[#FFFFFF] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B5B4B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título, código, cidade ou bairro..."
              className="h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/50 pr-3 pl-9 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
            />
          </div>

          <div className="flex border border-[#E8DDCD] bg-[#FCF5EE] p-0.5 text-xs">
            {(['todos', 'publicados', 'rascunhos'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 font-medium capitalize transition-colors ${
                  statusFilter === tab
                    ? 'bg-[#3B2614] text-[#FFFFFF]'
                    : 'text-[#5A4A3C] hover:text-[#3B2614]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setEditor(createEmptyEditor());
          }}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 bg-[#3B2614] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:bg-[#4A3626] whitespace-nowrap"
        >
          <Plus className="h-4 w-4 text-[#EBC79A]" />
          <span>Novo imóvel</span>
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`flex items-center justify-between border px-4 py-3 text-xs ${
            feedback.type === 'ok'
              ? 'border-[#C3853A]/50 bg-[#FFFFFF] text-[#3B2614]'
              : 'border-[#8B2E2E]/40 bg-[#FFF7F7] text-[#8B2E2E]'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'ok' && <Check className="h-4 w-4 text-[#8F5A22]" />}
            <span>{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[#6B5B4B] hover:text-[#3B2614]"
            aria-label="Fechar aviso"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Formulário de criação / edição */}
      {editor && (
        <form
          onSubmit={handleSave}
          className="border border-[#C3853A] bg-[#FFFFFF] p-6 sm:p-8 space-y-6"
          noValidate
        >
          <div className="flex items-start justify-between gap-4 border-b border-[#E8DDCD] pb-4">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8F5A22]">
                {editor.id ? 'Editando anúncio' : 'Cadastro de imóvel'}
              </p>
              <h3 className="mt-1 font-serif text-2xl font-medium text-[#3B2614]">
                {editor.id ? editor.title || 'Editar imóvel' : 'Adicionar novo imóvel ao banco'}
              </h3>
            </div>
            <button
              type="button"
              onClick={closeEditor}
              className="flex h-9 w-9 items-center justify-center border border-[#E8DDCD] text-[#5A4A3C] hover:border-[#3B2614] hover:text-[#3B2614]"
              aria-label="Fechar formulário"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#3B2614]">
                Título do anúncio *
              </label>
              <input
                type="text"
                value={editor.title}
                onChange={(e) => setEditor({ ...editor, title: e.target.value })}
                placeholder="Ex.: Casa térrea com 3 dormitórios em Nova Caieiras"
                className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">
                Código de referência *
              </label>
              <input
                type="text"
                value={editor.referenceCode}
                onChange={(e) => setEditor({ ...editor, referenceCode: e.target.value })}
                placeholder="NS-1001"
                className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">Finalidade *</label>
              <select
                value={editor.purpose}
                onChange={(e) =>
                  setEditor({ ...editor, purpose: e.target.value as PropertyPurpose })
                }
                className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              >
                <option value="venda">Venda</option>
                <option value="locacao">Locação</option>
                <option value="lancamento">Lançamento</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">Categoria *</label>
              <select
                value={editor.category}
                onChange={(e) =>
                  setEditor({ ...editor, category: e.target.value as PropertyCategory })
                }
                className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              >
                <option value="casa">Casa</option>
                <option value="apartamento">Apartamento</option>
                <option value="terreno">Terreno</option>
                <option value="comercial">Imóvel Comercial</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">Cidade *</label>
              <select
                value={ALL_CITIES.includes(editor.city) ? editor.city : ALL_CITIES[0]}
                onChange={(e) => setEditor({ ...editor, city: e.target.value })}
                className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              >
                {ALL_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">Bairro *</label>
              <input
                type="text"
                value={editor.neighborhood}
                onChange={(e) => setEditor({ ...editor, neighborhood: e.target.value })}
                placeholder="Ex.: Nova Caieiras, Centro..."
                className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">
                Valor (R$ — deixe vazio para Sob Consulta)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={editor.price}
                onChange={(e) => setEditor({ ...editor, price: e.target.value })}
                placeholder="480000"
                className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">
                Condomínio mensal (R$, opcional)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={editor.condominiumFee}
                onChange={(e) => setEditor({ ...editor, condominiumFee: e.target.value })}
                placeholder="450"
                className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">Área total (m²) *</label>
              <input
                type="number"
                min="1"
                step="any"
                value={editor.areaTotal}
                onChange={(e) => setEditor({ ...editor, areaTotal: e.target.value })}
                className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">
                Área construída (m², opcional)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={editor.areaBuilt}
                onChange={(e) => setEditor({ ...editor, areaBuilt: e.target.value })}
                className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            {editor.category === 'terreno' ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#3B2614]">
                    Finalidade do terreno
                  </label>
                  <select
                    value={editor.landPurpose}
                    onChange={(e) =>
                      setEditor({ ...editor, landPurpose: e.target.value as LandPurpose | '' })
                    }
                    className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                  >
                    <option value="">Selecione</option>
                    <option value="residencial">Residencial</option>
                    <option value="comercial">Comercial</option>
                    <option value="loteamento">Loteamento</option>
                    <option value="misto">Uso misto</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3B2614]">
                    Testada / frente (m)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={editor.frontageMeters}
                    onChange={(e) => setEditor({ ...editor, frontageMeters: e.target.value })}
                    placeholder="10"
                    className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3B2614]">Topografia</label>
                  <input
                    type="text"
                    value={editor.topography}
                    onChange={(e) => setEditor({ ...editor, topography: e.target.value })}
                    placeholder="Plano / Leve aclive"
                    className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                  />
                </div>
              </>
            ) : editor.category === 'comercial' ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#3B2614]">
                    Salas / Ambientes
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editor.commercialRooms}
                    onChange={(e) => setEditor({ ...editor, commercialRooms: e.target.value })}
                    className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3B2614]">Banheiros</label>
                  <input
                    type="number"
                    min="0"
                    value={editor.bathrooms}
                    onChange={(e) => setEditor({ ...editor, bathrooms: e.target.value })}
                    className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3B2614]">Vagas</label>
                  <input
                    type="number"
                    min="0"
                    value={editor.parkingSpaces}
                    onChange={(e) => setEditor({ ...editor, parkingSpaces: e.target.value })}
                    className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#3B2614]">Dormitórios</label>
                  <input
                    type="number"
                    min="0"
                    value={editor.bedrooms}
                    onChange={(e) => setEditor({ ...editor, bedrooms: e.target.value })}
                    className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3B2614]">Suítes</label>
                  <input
                    type="number"
                    min="0"
                    value={editor.suites}
                    onChange={(e) => setEditor({ ...editor, suites: e.target.value })}
                    className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3B2614]">Banheiros</label>
                  <input
                    type="number"
                    min="0"
                    value={editor.bathrooms}
                    onChange={(e) => setEditor({ ...editor, bathrooms: e.target.value })}
                    className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3B2614]">Vagas</label>
                  <input
                    type="number"
                    min="0"
                    value={editor.parkingSpaces}
                    onChange={(e) => setEditor({ ...editor, parkingSpaces: e.target.value })}
                    className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] tabular-nums focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                  />
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#3B2614]">
                Resumo curto para o cartão *
              </label>
              <textarea
                rows={2}
                value={editor.summary}
                onChange={(e) => setEditor({ ...editor, summary: e.target.value })}
                placeholder="Breve chamada de destaque para a listagem de imóveis..."
                className="mt-1 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 py-2 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">
                Observação sobre a localização / entorno
              </label>
              <textarea
                rows={2}
                value={editor.regionNote}
                onChange={(e) => setEditor({ ...editor, regionNote: e.target.value })}
                placeholder="Ex.: Próximo à estação, escolas e comércios do bairro..."
                className="mt-1 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 py-2 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-[#3B2614]">
                Descrição completa do imóvel *
              </label>
              <textarea
                rows={4}
                value={editor.description}
                onChange={(e) => setEditor({ ...editor, description: e.target.value })}
                placeholder="Descreva os ambientes, diferenciais construtivos, documentação e potencial..."
                className="mt-1 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 py-2 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#3B2614]">
                Características e diferenciais (um por linha)
              </label>
              <textarea
                rows={4}
                value={editor.featuresText}
                onChange={(e) => setEditor({ ...editor, featuresText: e.target.value })}
                className="mt-1 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 py-2 text-xs text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
              />
            </div>

            <div className="lg:col-span-2 border-t border-[#E8DDCD] pt-4">
              <AdminPhotoPicker
                value={splitLines(editor.imageUrlsText)}
                onChange={(next) => setEditor((prev) => (prev ? { ...prev, imageUrlsText: next.join('\n') } : prev))}
                onUploaded={(ref) => sessionUploads.current.add(ref)}
              />
              <details className="mt-4">
                <summary className="cursor-pointer text-xs font-medium text-[#5A4A3C]">
                  Opções avançadas: colar link de foto ou usar fotos de modelo
                </summary>
                <textarea
                  rows={3}
                  value={editor.imageUrlsText}
                  onChange={(e) => setEditor({ ...editor, imageUrlsText: e.target.value })}
                  placeholder="https://... (um link por linha)"
                  aria-label="Links das fotos, um por linha"
                  className="mt-2 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 py-2 text-xs text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PRESET_GALLERY.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => appendPresetImage(preset.url)}
                      className="border border-[#E8DDCD] bg-[#FCF5EE] px-2 py-1 text-[11px] text-[#5A4A3C] hover:border-[#C3853A] hover:text-[#3B2614]"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
              </details>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-[#E8DDCD] pt-4 text-xs text-[#3B2614]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editor.published}
                onChange={(e) => setEditor({ ...editor, published: e.target.checked })}
                className="h-4 w-4 accent-[#8F5A22]"
              />
              <span className="font-medium">Publicar no site imediatamente</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editor.featured}
                onChange={(e) => setEditor({ ...editor, featured: e.target.checked })}
                className="h-4 w-4 accent-[#8F5A22]"
              />
              <span className="font-medium">Exibir em destaque na Página Inicial</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] items-center justify-center bg-[#3B2614] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#4A3626] disabled:opacity-60"
            >
              {saving ? 'Salvando no banco...' : editor.id ? 'Salvar alterações' : 'Cadastrar imóvel'}
            </button>
            <button
              type="button"
              onClick={closeEditor}
              className="inline-flex min-h-[44px] items-center justify-center border border-[#3B2614] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#3B2614] hover:bg-[#FCF5EE]"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Estado vazio com importação opcional */}
      {properties.length === 0 ? (
        <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-10 text-center space-y-4">
          <Database className="mx-auto h-7 w-7 text-[#8F5A22]" strokeWidth={1.5} />
          <h3 className="font-serif text-2xl font-medium text-[#3B2614]">
            Nenhum imóvel real cadastrado ainda
          </h3>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#5A4A3C]">
            Enquanto não houver imóveis publicados aqui, o site público continua exibindo os
            registros demonstrativos. Você pode cadastrar seu primeiro imóvel real agora ou importar
            os 8 modelos base como rascunho para editar.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditor(createEmptyEditor())}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#3B2614] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#4A3626]"
            >
              <Plus className="h-4 w-4 text-[#EBC79A]" />
              <span>Cadastrar primeiro imóvel</span>
            </button>
            <button
              type="button"
              onClick={handleSeedDemo}
              disabled={seeding}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#3B2614] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#3B2614] hover:bg-[#FCF5EE] disabled:opacity-60"
            >
              <span>{seeding ? 'Importando rascunhos...' : 'Importar modelos base como rascunho'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="border border-[#E8DDCD] bg-[#FFFFFF] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8DDCD] bg-[#FCF5EE] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B5B4B]">
                <th className="px-4 py-3">Imóvel / Código</th>
                <th className="px-4 py-3">Tipo &amp; Região</th>
                <th className="px-4 py-3">Valor / Área</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EADC] text-sm">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-[#FCF5EE]/40">
                  <td className="px-4 py-4 align-top">
                    <p className="font-medium text-[#3B2614]">{item.title}</p>
                    <p className="mt-0.5 text-xs text-[#6B5B4B] tabular-nums">
                      Ref. {item.referenceCode} · /{item.slug}
                    </p>
                  </td>
                  <td className="px-4 py-4 align-top text-xs text-[#5A4A3C]">
                    <p className="font-medium text-[#3B2614]">
                      {PURPOSE_LABELS[item.purpose]} · {CATEGORY_LABELS[item.category]}
                    </p>
                    <p className="mt-0.5">
                      {item.neighborhood}, {item.city}
                    </p>
                  </td>
                  <td className="px-4 py-4 align-top text-xs tabular-nums">
                    <p className="font-semibold text-[#3B2614]">
                      {formatCurrencyBRL(item.price)}
                      {item.priceLabel ? ` ${item.priceLabel}` : ''}
                    </p>
                    <p className="mt-0.5 text-[#6B5B4B]">{formatArea(item.areaTotal)}</p>
                  </td>
                  <td className="px-4 py-4 align-top text-xs">
                    <div className="flex flex-col gap-1.5 items-start">
                      <button
                        type="button"
                        onClick={() => handleTogglePublished(item)}
                        className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-medium transition-colors ${
                          item.published
                            ? 'border-[#C3853A] bg-[#FCF5EE] text-[#3B2614]'
                            : 'border-[#E8DDCD] bg-[#FFFFFF] text-[#6B5B4B]'
                        }`}
                      >
                        {item.published ? (
                          <>
                            <Eye className="h-3.5 w-3.5 text-[#8F5A22]" />
                            <span>Publicado</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5" />
                            <span>Rascunho</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(item)}
                        className={`inline-flex items-center gap-1 text-[11px] transition-colors ${
                          item.featured
                            ? 'font-semibold text-[#8F5A22]'
                            : 'text-[#6B5B4B] hover:text-[#3B2614]'
                        }`}
                      >
                        <Star
                          className={`h-3 w-3 ${item.featured ? 'fill-[#8F5A22] text-[#8F5A22]' : ''}`}
                        />
                        <span>{item.featured ? 'Em destaque' : 'Marcar destaque'}</span>
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top text-right">
                    {confirmDeleteId === item.id ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="bg-[#8B2E2E] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#6E2222]"
                        >
                          Confirmar exclusão
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="border border-[#E8DDCD] px-2.5 py-1.5 text-xs text-[#5A4A3C]"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setFeedback(null);
                            setEditor(recordToEditor(item));
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center gap-1 border border-[#E8DDCD] px-3 py-1.5 text-xs font-medium text-[#3B2614] hover:border-[#3B2614]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Excluir ${item.title}`}
                          className="inline-flex items-center justify-center border border-[#E8DDCD] p-1.5 text-[#6B5B4B] hover:border-[#8B2E2E] hover:text-[#8B2E2E]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-[#6B5B4B]">
                    Nenhum imóvel encontrado para os filtros atuais.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
