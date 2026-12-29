import React, { useState } from 'react';
import { Check, Shield, Trash2, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../firebase';
import { addAdminEmail, removeAdminEmail, removeAdminUser } from '../../services/firestoreService';
import { AdminUserRecord } from '../../types/admin';

interface AdminTeamTabProps {
  admins: AdminUserRecord[];
}

export function AdminTeamTab({ admins }: AdminTeamTabProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmRemoveUid, setConfirmRemoveUid] = useState<string | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (name.trim().length < 2) {
      setFeedback({ type: 'err', text: 'Informe o nome da administradora ou integrante.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFeedback({ type: 'err', text: 'Informe um endereço de e-mail Google válido.' });
      return;
    }

    setSaving(true);
    try {
      await addAdminEmail({ email: email.trim(), name: name.trim() });
      setName('');
      setEmail('');
      setFeedback({
        type: 'ok',
        text: 'Acesso liberado! Agora é só a pessoa abrir /acesso-restrito e entrar com esta conta Google.',
      });
    } catch {
      setFeedback({
        type: 'err',
        text: 'Não foi possível liberar este e-mail. Confira se está escrito certo, sem espaços.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (admin: AdminUserRecord) => {
    setFeedback(null);
    try {
      if (admin.byEmail) await removeAdminEmail(admin.email);
      else await removeAdminUser(admin.uid);
      setConfirmRemoveUid(null);
      setFeedback({ type: 'ok', text: 'Acesso administrativo removido.' });
    } catch {
      setFeedback({ type: 'err', text: 'Não foi possível remover o acesso.' });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Formulário para autorizar Caroline / equipe */}
      <div className="lg:col-span-5 border border-[#E8DDCD] bg-[#FFFFFF] p-6 sm:p-7 space-y-5">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8F5A22]">
            Liberar acesso ao painel
          </p>
          <h3 className="mt-1 font-serif text-2xl font-medium text-[#3B2614]">
            Autorizar administradora ou equipe
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#5A4A3C]">
            Digite o nome e o e-mail Google (Gmail) da pessoa. Depois, ela só precisa abrir{' '}
            <strong className="text-[#3B2614]">/acesso-restrito</strong> e entrar com essa mesma
            conta Google. Não precisa copiar nenhum código.
          </p>
        </div>

        <form onSubmit={handleAdd} className="space-y-4" noValidate>
          <div>
            <label htmlFor="team-name" className="block text-xs font-medium text-[#3B2614]">Nome *</label>
            <input
              id="team-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Caroline"
              className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label htmlFor="team-email" className="block text-xs font-medium text-[#3B2614]">E-mail Google *</label>
            <input
              id="team-email"
              type="email"
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="caroline@gmail.com"
              className="mt-1 h-10 w-full border border-[#E8DDCD] bg-[#FCF5EE]/40 px-3 text-sm text-[#3B2614] focus:border-[#C3853A] focus:bg-[#FFFFFF]"
            />
          </div>

          {feedback && (
            <p
              role={feedback.type === 'err' ? 'alert' : 'status'}
              className={`flex items-start gap-2 text-xs ${
                feedback.type === 'ok' ? 'text-[#3B2614]' : 'text-[#8B2E2E]'
              }`}
            >
              {feedback.type === 'ok' && <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8F5A22]" />}
              <span>{feedback.text}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#3B2614] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#4A3626] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4 text-[#EBC79A]" />
            <span>{saving ? 'Autorizando...' : 'Autorizar acesso'}</span>
          </button>
        </form>
      </div>

      {/* Lista de contas autorizadas */}
      <div className="lg:col-span-7 border border-[#E8DDCD] bg-[#FFFFFF] p-6 sm:p-7 space-y-5">
        <div>
          <h3 className="font-serif text-2xl font-medium text-[#3B2614]">
            Contas com acesso administrativo
          </h3>
          <p className="mt-1 text-xs text-[#5A4A3C]">
            Apenas as contas verificadas listadas abaixo podem editar imóveis, campanhas,
            configurações e visualizar os atendimentos recebidos pelo site.
          </p>
        </div>

        <div className="space-y-3">
          {/* Conta principal configurada nas regras de segurança */}
          <div className="flex items-center justify-between gap-4 border border-[#C3853A]/45 bg-[#FCF5EE] p-4">
            <div className="flex items-start gap-3">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#8F5A22]" />
              <div>
                <p className="text-sm font-medium text-[#3B2614]">Administrador principal</p>
                <p className="text-xs text-[#5A4A3C]">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8F5A22]">
              Permanente
            </span>
          </div>

          {admins.map((admin) => {
            const key = admin.byEmail ? `email:${admin.email}` : `uid:${admin.uid}`;
            const isSelf = admin.byEmail
              ? admin.email.toLowerCase() === (user?.email ?? '').toLowerCase()
              : admin.uid === user?.uid;
            return (
            <div
              key={key}
              className="flex flex-wrap items-center justify-between gap-4 border border-[#E8DDCD] p-4"
            >
              <div>
                <p className="text-sm font-medium text-[#3B2614]">{admin.name}</p>
                <p className="text-xs text-[#5A4A3C]">{admin.email}</p>
                <p className="mt-0.5 text-[11px] text-[#6B5B4B]">
                  {admin.byEmail ? 'Entra com o Google por este e-mail' : `Liberado por código (UID ${admin.uid})`}
                </p>
              </div>

              {!isSelf && (
                <div>
                  {confirmRemoveUid === key ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRemove(admin)}
                        className="bg-[#8B2E2E] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]"
                      >
                        Remover
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveUid(null)}
                        className="border border-[#E8DDCD] px-2.5 py-1.5 text-xs text-[#5A4A3C]"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveUid(key)}
                      className="inline-flex items-center gap-1 border border-[#E8DDCD] px-3 py-1.5 text-xs text-[#6B5B4B] hover:border-[#8B2E2E] hover:text-[#8B2E2E]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Revogar</span>
                    </button>
                  )}
                </div>
              )}
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
