import React, { useState } from 'react';
import { Check, Edit3, Megaphone, Pause, Play, Plus, Trash2, X } from 'lucide-react';
import { ALL_CITIES } from '../../data/regions';
import {
  CampaignFormPayload,
  deleteCampaignAdmin,
  saveCampaignAdmin,
  toggleCampaignActiveAdmin,
} from '../../services/firestoreService';
import { CampaignRecord } from '../../types/admin';

interface AdminCampaignsTabProps {
  campaigns: CampaignRecord[];
}

const TARGET_PRESETS = [
  { label: 'Catálogo Comprar', value: '/comprar' },
  { label: 'Catálogo Alugar', value: '/alugar' },
  { label: 'Terrenos', value: '/terrenos' },
  { label: 'Minha Casa Minha Vida', value: '/minha-casa-minha-vida' },
  { label: 'Lançamentos', value: '/lancamentos' },
  { label: 'Abrir WhatsApp', value: 'whatsapp' },
];

function createEmptyCampaign(): CampaignFormPayload {
  return {
    eyebrow: 'Campanha em destaque',
    title: '',
    description: '',
    ctaLabel: 'Ver oportunidades',
    ctaTarget: '/comprar',
    highlightCity: '',
    validUntil: '',
    active: true,
    priority: 10,
  };
}

export function AdminCampaignsTab({ campaigns }: AdminCampaignsTabProps) {
  const [editor, setEditor] = useState<CampaignFormPayload | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    setFeedback(null);

    if (editor.title.trim().length < 3) {
      setFeedback({ type: 'err', text: 'Informe o título da campanha (mínimo 3 caracteres).' });
      return;
    }
    if (editor.description.trim().length < 6) {
      setFeedback({ type: 'err', text: 'Informe a descrição da campanha (mínimo 6 caracteres).' });
      return;
    }
    if (editor.ctaLabel.trim().length < 2) {
      setFeedback({ type: 'err', text: 'Informe o texto do botão de ação.' });
      return;
    }

    setSaving(true);
    try {
      await saveCampaignAdmin(editor);
      setEditor(null);
      setFeedback({
        type: 'ok',
        text: editor.id
          ? 'Campanha atualizada. As alterações já estão refletidas na Página Inicial.'
          : 'Campanha criada com sucesso.',
      });
    } catch {
      setFeedback({ type: 'err', text: 'Não foi possível salvar a campanha.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (camp: CampaignRecord) => {
    setFeedback(null);
    try {
      await toggleCampaignActiveAdmin(camp.id, !camp.active);
    } catch {
      setFeedback({ type: 'err', text: 'Erro ao atualizar o status da campanha.' });
    }
  };

  const handleDelete = async (id: string) => {
    setFeedback(null);
    try {
      await deleteCampaignAdmin(id);
      setConfirmDeleteId(null);
      setFeedback({ type: 'ok', text: 'Campanha excluída.' });
    } catch {
      setFeedback({ type: 'err', text: 'Erro ao excluir a campanha.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border border-[#E6DFD3] bg-[#FFFFFF] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-serif text-2xl font-medium text-[#222222]">
            Campanhas e Destaques Comerciais
          </h3>
          <p className="mt-1 text-xs text-[#4A4844]">
            Campanhas ativas aparecem automaticamente no topo da Página Inicial (até 2 em paralelo,
            ordenadas pela prioridade).
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setEditor(createEmptyCampaign());
          }}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 bg-[#222222] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#3A3835] whitespace-nowrap"
        >
          <Plus className="h-4 w-4 text-[#E5CCA0]" />
          <span>Nova campanha</span>
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`flex items-center justify-between border px-4 py-3 text-xs ${
            feedback.type === 'ok'
              ? 'border-[#C9A03B]/50 bg-[#FFFFFF] text-[#222222]'
              : 'border-[#8B2E2E]/40 bg-[#FFF7F7] text-[#8B2E2E]'
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'ok' && <Check className="h-4 w-4 text-[#A6822A]" />}
            <span>{feedback.text}</span>
          </span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Fechar aviso">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {editor && (
        <form
          onSubmit={handleSave}
          className="border border-[#C9A03B] bg-[#FFFFFF] p-6 sm:p-8 space-y-5"
          noValidate
        >
          <div className="flex items-start justify-between gap-4 border-b border-[#E6DFD3] pb-4">
            <h3 className="font-serif text-2xl font-medium text-[#222222]">
              {editor.id ? 'Editar campanha' : 'Criar nova campanha'}
            </h3>
            <button
              type="button"
              onClick={() => setEditor(null)}
              className="flex h-9 w-9 items-center justify-center border border-[#E6DFD3] text-[#4A4844]"
              aria-label="Fechar formulário"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#222222]">
                Etiqueta superior (opcional)
              </label>
              <input
                type="text"
                value={editor.eyebrow}
                onChange={(e) => setEditor({ ...editor, eyebrow: e.target.value })}
                placeholder="Ex.: Feirão Minha Casa Minha Vida"
                className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#222222]">
                Cidade em destaque (opcional)
              </label>
              <select
                value={editor.highlightCity}
                onChange={(e) => setEditor({ ...editor, highlightCity: e.target.value })}
                className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              >
                <option value="">Toda a região</option>
                {ALL_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#222222]">
                Título da campanha *
              </label>
              <input
                type="text"
                value={editor.title}
                onChange={(e) => setEditor({ ...editor, title: e.target.value })}
                placeholder="Ex.: Condições especiais para o primeiro imóvel em Caieiras e Franco da Rocha"
                className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#222222]">Descrição *</label>
              <textarea
                rows={3}
                value={editor.description}
                onChange={(e) => setEditor({ ...editor, description: e.target.value })}
                placeholder="Explique o benefício ou a oportunidade da campanha de forma clara e objetiva..."
                className="mt-1 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 py-2 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#222222]">
                Texto do botão (CTA) *
              </label>
              <input
                type="text"
                value={editor.ctaLabel}
                onChange={(e) => setEditor({ ...editor, ctaLabel: e.target.value })}
                placeholder="Simular agora"
                className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#222222]">
                Destino do botão (rota interna ou &quot;whatsapp&quot;) *
              </label>
              <input
                type="text"
                value={editor.ctaTarget}
                onChange={(e) => setEditor({ ...editor, ctaTarget: e.target.value })}
                placeholder="/minha-casa-minha-vida ou whatsapp"
                className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TARGET_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setEditor({ ...editor, ctaTarget: preset.value })}
                    className="border border-[#E6DFD3] bg-[#FAF6EF] px-2 py-0.5 text-[11px] text-[#4A4844] hover:border-[#C9A03B] hover:text-[#222222]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#222222]">
                Validade exibida (opcional)
              </label>
              <input
                type="text"
                value={editor.validUntil}
                onChange={(e) => setEditor({ ...editor, validUntil: e.target.value })}
                placeholder="Ex.: 30/06/2026"
                className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#222222]">
                Prioridade (0 a 100 — maior aparece primeiro)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={editor.priority}
                onChange={(e) => setEditor({ ...editor, priority: Number(e.target.value) })}
                className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] tabular-nums focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#222222] cursor-pointer">
            <input
              type="checkbox"
              checked={editor.active}
              onChange={(e) => setEditor({ ...editor, active: e.target.checked })}
              className="h-4 w-4 accent-[#C9A03B]"
            />
            <span>Manter campanha ativa no site</span>
          </label>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] items-center bg-[#222222] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#3A3835] disabled:opacity-60"
            >
              {saving ? 'Salvando...' : editor.id ? 'Salvar alterações' : 'Publicar campanha'}
            </button>
            <button
              type="button"
              onClick={() => setEditor(null)}
              className="inline-flex min-h-[44px] items-center border border-[#222222] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#222222] hover:bg-[#FAF6EF]"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {campaigns.length === 0 ? (
        <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-10 text-center space-y-3">
          <Megaphone className="mx-auto h-7 w-7 text-[#C9A03B]" strokeWidth={1.5} />
          <h3 className="font-serif text-2xl font-medium text-[#222222]">
            Nenhuma campanha criada ainda
          </h3>
          <p className="mx-auto max-w-md text-sm text-[#4A4844]">
            Crie campanhas sazonais (como Minha Casa Minha Vida, Feirão de Terrenos ou Captação de
            Imóveis) e ative ou pause quando quiser.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {campaigns.map((camp) => (
            <div
              key={camp.id}
              className="flex flex-col justify-between border border-[#E6DFD3] bg-[#FFFFFF] p-6"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold uppercase tracking-[0.14em] text-[#A6822A]">
                    {camp.eyebrow || 'Campanha'}
                  </span>
                  <span className="tabular-nums text-[#6E675F]">
                    Prioridade {camp.priority} · {camp.active ? 'Ativa no site' : 'Pausada'}
                  </span>
                </div>
                <h4 className="mt-2 font-serif text-2xl font-medium text-[#222222]">
                  {camp.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#4A4844]">{camp.description}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6E675F]">
                  <span>
                    Botão: <strong className="text-[#222222]">{camp.ctaLabel}</strong> ({camp.ctaTarget})
                  </span>
                  {camp.highlightCity && <span>Cidade: {camp.highlightCity}</span>}
                  {camp.validUntil && <span>Validade: {camp.validUntil}</span>}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F2ECE1] pt-4">
                <button
                  type="button"
                  onClick={() => handleToggle(camp)}
                  className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium ${
                    camp.active
                      ? 'border-[#C9A03B] bg-[#FAF6EF] text-[#222222]'
                      : 'border-[#E6DFD3] text-[#4A4844]'
                  }`}
                >
                  {camp.active ? (
                    <>
                      <Pause className="h-3.5 w-3.5 text-[#A6822A]" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 text-[#A6822A]" />
                      <span>Ativar</span>
                    </>
                  )}
                </button>

                {confirmDeleteId === camp.id ? (
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDelete(camp.id)}
                      className="bg-[#8B2E2E] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="border border-[#E6DFD3] px-2.5 py-1.5 text-xs text-[#4A4844]"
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
                        setEditor({
                          id: camp.id,
                          eyebrow: camp.eyebrow,
                          title: camp.title,
                          description: camp.description,
                          ctaLabel: camp.ctaLabel,
                          ctaTarget: camp.ctaTarget,
                          highlightCity: camp.highlightCity,
                          validUntil: camp.validUntil,
                          active: camp.active,
                          priority: camp.priority,
                        });
                      }}
                      className="inline-flex items-center gap-1 border border-[#E6DFD3] px-3 py-1.5 text-xs font-medium text-[#222222] hover:border-[#222222]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(camp.id)}
                      aria-label={`Excluir ${camp.title}`}
                      className="border border-[#E6DFD3] p-1.5 text-[#6E675F] hover:border-[#8B2E2E] hover:text-[#8B2E2E]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
