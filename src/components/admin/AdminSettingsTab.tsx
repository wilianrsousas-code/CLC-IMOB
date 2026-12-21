import React, { useEffect, useState } from 'react';
import { Check, Save } from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { saveSiteSettingsAdmin } from '../../services/firestoreService';
import { SiteSettingsRecord } from '../../types/admin';

export function AdminSettingsTab() {
  const { settings, applyLocalSettings } = useSiteSettings();
  const [form, setForm] = useState<SiteSettingsRecord>({
    whatsappNumber: settings.whatsappNumber,
    phoneDisplay: settings.phoneDisplay,
    contactEmail: settings.contactEmail,
    creci: settings.creci,
    responsibleName: settings.responsibleName,
    officeAddress: settings.officeAddress,
    officeHours: settings.officeHours,
    logoUrl: settings.logoUrl,
    instagramUrl: settings.instagramUrl,
    facebookUrl: settings.facebookUrl,
    linkedinUrl: settings.linkedinUrl,
    youtubeUrl: settings.youtubeUrl,
    aboutLeaderBio: settings.aboutLeaderBio,
    aboutLeaderPhotoUrl: settings.aboutLeaderPhotoUrl,
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setForm({
      whatsappNumber: settings.whatsappNumber,
      phoneDisplay: settings.phoneDisplay,
      contactEmail: settings.contactEmail,
      creci: settings.creci,
      responsibleName: settings.responsibleName,
      officeAddress: settings.officeAddress,
      officeHours: settings.officeHours,
      logoUrl: settings.logoUrl,
      instagramUrl: settings.instagramUrl,
      facebookUrl: settings.facebookUrl,
      linkedinUrl: settings.linkedinUrl,
      youtubeUrl: settings.youtubeUrl,
      aboutLeaderBio: settings.aboutLeaderBio,
      aboutLeaderPhotoUrl: settings.aboutLeaderPhotoUrl,
    });
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (form.logoUrl.trim().startsWith('data:') || form.aboutLeaderPhotoUrl.trim().startsWith('data:')) {
      setFeedback({
        type: 'err',
        text: 'Use URLs públicas de imagem (https://...) em vez de código base64.',
      });
      return;
    }

    setSaving(true);
    try {
      await saveSiteSettingsAdmin(form);
      applyLocalSettings(form);
      setFeedback({
        type: 'ok',
        text: 'Configurações salvas e aplicadas ao vivo em todo o site (Cabeçalho, Rodapé, WhatsApp, Contato e Sobre Nós).',
      });
    } catch {
      setFeedback({
        type: 'err',
        text: 'Não foi possível salvar as configurações agora. Tente novamente.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6" noValidate>
      <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-6 sm:p-8 space-y-6">
        <div className="border-b border-[#E6DFD3] pb-4">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#A6822A]">
            Atualização ao vivo sem programador
          </p>
          <h3 className="mt-1 font-serif text-2xl font-medium text-[#222222]">
            Canais Oficiais, CRECI e Identidade da CLC Imobiliária
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#4A4844]">
            Tudo o que for preenchido abaixo passa a valer imediatamente nos botões de WhatsApp,
            rodapé, página de Contato e página Sobre Nós.
          </p>
        </div>

        {/* Canais de Atendimento */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#222222]">
              WhatsApp oficial (DDI + DDD + número, somente dígitos)
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="5511999999999"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] tabular-nums focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">
              Telefone exibido no site
            </label>
            <input
              type="text"
              value={form.phoneDisplay}
              onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })}
              placeholder="(11) 99999-9999"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">
              E-mail institucional
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              placeholder="contato@clcimobiliaria.com.br"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">
              Registro CRECI (PF ou PJ)
            </label>
            <input
              type="text"
              value={form.creci}
              onChange={(e) => setForm({ ...form, creci: e.target.value })}
              placeholder="Ex.: 000000-F / SP"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">
              Nome da responsável / Corretora
            </label>
            <input
              type="text"
              value={form.responsibleName}
              onChange={(e) => setForm({ ...form, responsibleName: e.target.value })}
              placeholder="Caroline — CLC Imobiliária"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">
              Horário de atendimento
            </label>
            <input
              type="text"
              value={form.officeHours}
              onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
              placeholder="Seg. a Sáb., das 9h às 18h"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#222222]">
              Endereço comercial (opcional)
            </label>
            <input
              type="text"
              value={form.officeAddress}
              onChange={(e) => setForm({ ...form, officeAddress: e.target.value })}
              placeholder="Rua / Avenida, número — Bairro, Cidade - SP"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>
        </div>

        {/* Logotipo e Redes Sociais */}
        <div className="border-t border-[#E6DFD3] pt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#222222]">
              URL do Logotipo oficial (opcional — deixe em branco para manter o emblema dourado CLC)
            </label>
            <input
              type="url"
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="https://.../logo-clc.png"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">Instagram (URL)</label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              placeholder="https://instagram.com/..."
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">Facebook (URL)</label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              placeholder="https://facebook.com/..."
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">LinkedIn (URL)</label>
            <input
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/..."
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">YouTube (URL)</label>
            <input
              type="url"
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              placeholder="https://youtube.com/..."
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>
        </div>

        {/* Apresentação de Caroline na página Sobre Nós */}
        <div className="border-t border-[#E6DFD3] pt-6 space-y-4">
          <h4 className="font-serif text-xl font-medium text-[#222222]">
            Apresentação profissional (Página Sobre Nós)
          </h4>
          <div>
            <label className="block text-xs font-medium text-[#222222]">
              URL da fotografia oficial de Caroline (opcional)
            </label>
            <input
              type="url"
              value={form.aboutLeaderPhotoUrl}
              onChange={(e) => setForm({ ...form, aboutLeaderPhotoUrl: e.target.value })}
              placeholder="https://..."
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#222222]">
              Texto de apresentação oficial
            </label>
            <textarea
              rows={5}
              value={form.aboutLeaderBio}
              onChange={(e) => setForm({ ...form, aboutLeaderBio: e.target.value })}
              placeholder="Conte a trajetória, propósito e forma de atendimento da liderança da CLC Imobiliária..."
              className="mt-1 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 py-2 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>
        </div>

        {feedback && (
          <div
            role={feedback.type === 'err' ? 'alert' : 'status'}
            className={`flex items-center gap-2 border px-4 py-3 text-xs ${
              feedback.type === 'ok'
                ? 'border-[#C9A03B]/50 bg-[#FAF6EF] text-[#222222]'
                : 'border-[#8B2E2E]/40 bg-[#FFF7F7] text-[#8B2E2E]'
            }`}
          >
            {feedback.type === 'ok' && <Check className="h-4 w-4 shrink-0 text-[#A6822A]" />}
            <span>{feedback.text}</span>
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[46px] items-center gap-2 bg-[#222222] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#3A3835] disabled:opacity-60"
          >
            <Save className="h-4 w-4 text-[#E5CCA0]" />
            <span>{saving ? 'Salvando configurações...' : 'Salvar e atualizar o site'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
