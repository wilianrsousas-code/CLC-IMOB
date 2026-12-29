import { useMemo, useState } from 'react';
import { Check, Inbox, MessageCircle, Save, Trash2 } from 'lucide-react';
import { deleteLeadAdmin, updateLeadAdmin } from '../../services/firestoreService';
import { LeadRecord, LeadSource, LeadStatus } from '../../types/admin';

interface AdminLeadsTabProps {
  leads: LeadRecord[];
}

const SOURCE_LABELS: Record<LeadSource, string> = {
  property_detail: 'Interesse em imóvel',
  contact_page: 'Formulário de contato',
  advertise_property: 'Anuncie seu imóvel',
  development_interest: 'Lançamentos parceiros',
};

const STATUS_LABELS: Record<LeadStatus, string> = {
  novo: 'Novo',
  em_atendimento: 'Em atendimento',
  concluido: 'Concluído',
  arquivado: 'Arquivado',
};

function formatDateTimePt(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function buildClientWhatsAppUrl(phone: string, clientName: string, subject: string): string | null {
  let digits = phone.replace(/\D/g, '');
  if (digits.length < 10) return null;
  if (digits.length === 10 || digits.length === 11) {
    digits = `55${digits}`;
  }
  const msg = encodeURIComponent(
    `Olá, ${clientName}! Aqui é da Novo Solo. Recebemos seu contato sobre "${subject}" pelo site e gostaríamos de ajudar.`
  );
  return `https://wa.me/${digits}?text=${msg}`;
}

export function AdminLeadsTab({ leads }: AdminLeadsTabProps) {
  const [filter, setFilter] = useState<'todos' | LeadStatus>('todos');
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [statusDraft, setStatusDraft] = useState<Record<string, LeadStatus>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (filter === 'todos' ? leads : leads.filter((l) => l.status === filter)),
    [leads, filter]
  );

  const handleSaveLead = async (lead: LeadRecord) => {
    const nextStatus = statusDraft[lead.id] ?? lead.status;
    const nextNotes = notesDraft[lead.id] ?? lead.adminNotes;
    setSavingId(lead.id);
    try {
      await updateLeadAdmin(lead.id, nextStatus, nextNotes);
      setSavedId(lead.id);
      setTimeout(() => setSavedId((prev) => (prev === lead.id ? null : prev)), 2200);
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteLeadAdmin(id);
    setConfirmDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="border-l-4 border-[#8F5A22] bg-[#FCF5EE] p-4 text-sm leading-relaxed text-[#3B2614]">
        <strong className="font-semibold">Os contatos novos chegam direto no WhatsApp.</strong> Desde
        29/12/2026 o site não guarda mais nome nem mensagem de quem preenche os formulários (LGPD).
        Esta aba mostra só contatos antigos. Quando não precisar mais deles, apague.
      </div>
      <div className="flex flex-col gap-4 border border-[#E8DDCD] bg-[#FFFFFF] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-serif text-2xl font-medium text-[#3B2614]">
            Atendimentos e Leads Recebidos
          </h3>
          <p className="mt-1 text-xs text-[#5A4A3C]">
            Todas as mensagens enviadas pelos formulários de Contato, Detalhe de Imóvel,
            Lançamentos e Anuncie seu Imóvel ficam salvas aqui com privacidade.
          </p>
        </div>

        <div className="flex flex-wrap border border-[#E8DDCD] bg-[#FCF5EE] p-0.5 text-xs">
          {(['todos', 'novo', 'em_atendimento', 'concluido', 'arquivado'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 font-medium transition-colors ${
                filter === st ? 'bg-[#3B2614] text-[#FFFFFF]' : 'text-[#5A4A3C] hover:text-[#3B2614]'
              }`}
            >
              {st === 'todos' ? 'Todos' : STATUS_LABELS[st]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-10 text-center space-y-3">
          <Inbox className="mx-auto h-7 w-7 text-[#8F5A22]" strokeWidth={1.5} />
          <h4 className="font-serif text-2xl font-medium text-[#3B2614]">
            Nenhum atendimento nesta visualização
          </h4>
          <p className="mx-auto max-w-md text-sm text-[#5A4A3C]">
            Os pedidos de visita, informações e anúncios agora vão direto para o WhatsApp da
            Novo Solo, sem passar por aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => {
            const currentStatus = statusDraft[lead.id] ?? lead.status;
            const currentNotes = notesDraft[lead.id] ?? lead.adminNotes;
            const waUrl = buildClientWhatsAppUrl(lead.phone, lead.name, lead.subject);

            return (
              <div key={lead.id} className="border border-[#E8DDCD] bg-[#FFFFFF] p-6 space-y-4">
                <div className="flex flex-col gap-3 border-b border-[#F4EADC] pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B5B4B]">
                      <span className="font-semibold uppercase tracking-[0.12em] text-[#8F5A22]">
                        {SOURCE_LABELS[lead.source]}
                      </span>
                      {lead.propertyCode && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#3B2614] tabular-nums">
                            Ref. {lead.propertyCode}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatDateTimePt(lead.createdAt)}</span>
                    </div>
                    <h4 className="mt-1.5 font-serif text-2xl font-medium text-[#3B2614]">
                      {lead.name}
                    </h4>
                    <p className="mt-0.5 text-xs font-medium text-[#5A4A3C]">{lead.subject}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#3B2614] px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#4A3626] whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#EBC79A]" />
                        <span>Responder WhatsApp</span>
                      </a>
                    )}
                    {confirmDeleteId === lead.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(lead.id)}
                          className="bg-[#8B2E2E] px-3 py-2 text-xs font-semibold text-[#FFFFFF]"
                        >
                          Confirmar
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="border border-[#E8DDCD] px-2.5 py-2 text-xs text-[#5A4A3C]"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(lead.id)}
                        aria-label={`Remover lead de ${lead.name}`}
                        className="border border-[#E8DDCD] p-2 text-[#6B5B4B] hover:border-[#8B2E2E] hover:text-[#8B2E2E]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 text-xs text-[#5A4A3C] sm:grid-cols-3">
                  <div>
                    <span className="block text-[11px] uppercase tracking-[0.1em] text-[#6B5B4B]">
                      Telefone / WhatsApp
                    </span>
                    <span className="mt-0.5 block font-medium text-[#3B2614] tabular-nums">
                      {lead.phone}
                    </span>
                  </div>
                  {lead.email && (
                    <div>
                      <span className="block text-[11px] uppercase tracking-[0.1em] text-[#6B5B4B]">
                        E-mail
                      </span>
                      <span className="mt-0.5 block font-medium text-[#3B2614] break-all">
                        {lead.email}
                      </span>
                    </div>
                  )}
                  {(lead.city || lead.neighborhood) && (
                    <div>
                      <span className="block text-[11px] uppercase tracking-[0.1em] text-[#6B5B4B]">
                        Localização
                      </span>
                      <span className="mt-0.5 block font-medium text-[#3B2614]">
                        {[lead.neighborhood, lead.city].filter(Boolean).join(', ')}
                      </span>
                    </div>
                  )}
                </div>

                {lead.message && (
                  <div className="border border-[#E8DDCD] bg-[#FCF5EE] p-4 text-sm leading-relaxed text-[#3B2614] whitespace-pre-line">
                    {lead.message}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#6B5B4B]">
                      Status do atendimento
                    </label>
                    <select
                      value={currentStatus}
                      onChange={(e) =>
                        setStatusDraft({ ...statusDraft, [lead.id]: e.target.value as LeadStatus })
                      }
                      className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-xs font-medium text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                    >
                      <option value="novo">Novo</option>
                      <option value="em_atendimento">Em atendimento</option>
                      <option value="concluido">Concluído</option>
                      <option value="arquivado">Arquivado</option>
                    </select>
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-medium uppercase tracking-[0.1em] text-[#6B5B4B]">
                      Anotações internas da equipe
                    </label>
                    <input
                      type="text"
                      value={currentNotes}
                      onChange={(e) =>
                        setNotesDraft({ ...notesDraft, [lead.id]: e.target.value })
                      }
                      placeholder="Ex.: Visita agendada para sábado às 10h..."
                      className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-xs text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      disabled={savingId === lead.id}
                      onClick={() => handleSaveLead(lead)}
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 border border-[#3B2614] bg-[#FFFFFF] px-4 text-xs font-semibold uppercase tracking-[0.1em] text-[#3B2614] transition-colors hover:bg-[#3B2614] hover:text-[#FFFFFF] disabled:opacity-60"
                    >
                      {savedId === lead.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#8F5A22]" />
                          <span>Salvo</span>
                        </>
                      ) : (
                        <>
                          <Save className="h-3.5 w-3.5" />
                          <span>{savingId === lead.id ? 'Salvando...' : 'Atualizar'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
