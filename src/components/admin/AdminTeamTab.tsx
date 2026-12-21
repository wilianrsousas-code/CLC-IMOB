import React, { useState } from 'react';
import { Check, Shield, Trash2, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../firebase';
import { addAdminUser, removeAdminUser } from '../../services/firestoreService';
import { AdminUserRecord } from '../../types/admin';

interface AdminTeamTabProps {
  admins: AdminUserRecord[];
}

export function AdminTeamTab({ admins }: AdminTeamTabProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [uid, setUid] = useState('');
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
    if (uid.trim().length < 6) {
      setFeedback({ type: 'err', text: 'Cole o UID exibido na tela de acesso da pessoa.' });
      return;
    }

    setSaving(true);
    try {
      await addAdminUser({ uid: uid.trim(), email: email.trim(), name: name.trim() });
      setName('');
      setEmail('');
      setUid('');
      setFeedback({
        type: 'ok',
        text: 'Acesso administrativo autorizado! A pessoa já pode clicar em "Verificar acesso novamente" para entrar no painel.',
      });
    } catch {
      setFeedback({
        type: 'err',
        text: 'Não foi possível autorizar este UID. Confira se não há espaços ou caracteres inválidos.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (targetUid: string) => {
    setFeedback(null);
    try {
      await removeAdminUser(targetUid);
      setConfirmRemoveUid(null);
      setFeedback({ type: 'ok', text: 'Acesso administrativo removido.' });
    } catch {
      setFeedback({ type: 'err', text: 'Não foi possível remover o acesso.' });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Formulário para autorizar Caroline / equipe */}
      <div className="lg:col-span-5 border border-[#E6DFD3] bg-[#FFFFFF] p-6 sm:p-7 space-y-5">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#A6822A]">
            Liberar acesso ao painel
          </p>
          <h3 className="mt-1 font-serif text-2xl font-medium text-[#222222]">
            Autorizar administradora ou equipe
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#4A4844]">
            Para liberar o acesso da Caroline (ou de outra corretora), peça para ela abrir{' '}
            <strong className="text-[#222222]">/acesso-restrito</strong>, entrar com a conta Google
            dela e clicar em <strong className="text-[#222222]">Copiar meu UID</strong>. Depois,
            cole os dados abaixo.
          </p>
        </div>

        <form onSubmit={handleAdd} className="space-y-4" noValidate>
          <div>
            <label className="block text-xs font-medium text-[#222222]">Nome *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Caroline"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">E-mail Google *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="caroline@gmail.com"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222]">UID da conta Google *</label>
            <input
              type="text"
              value={uid}
              onChange={(e) => setUid(e.target.value)}
              placeholder="Cole o código UID aqui"
              className="mt-1 h-10 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3 font-mono text-xs text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
            />
          </div>

          {feedback && (
            <p
              role={feedback.type === 'err' ? 'alert' : 'status'}
              className={`flex items-start gap-2 text-xs ${
                feedback.type === 'ok' ? 'text-[#222222]' : 'text-[#8B2E2E]'
              }`}
            >
              {feedback.type === 'ok' && <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#A6822A]" />}
              <span>{feedback.text}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#222222] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] hover:bg-[#3A3835] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4 text-[#E5CCA0]" />
            <span>{saving ? 'Autorizando...' : 'Autorizar acesso'}</span>
          </button>
        </form>
      </div>

      {/* Lista de contas autorizadas */}
      <div className="lg:col-span-7 border border-[#E6DFD3] bg-[#FFFFFF] p-6 sm:p-7 space-y-5">
        <div>
          <h3 className="font-serif text-2xl font-medium text-[#222222]">
            Contas com acesso administrativo
          </h3>
          <p className="mt-1 text-xs text-[#4A4844]">
            Apenas as contas verificadas listadas abaixo podem editar imóveis, campanhas,
            configurações e visualizar os atendimentos recebidos pelo site.
          </p>
        </div>

        <div className="space-y-3">
          {/* Conta principal configurada nas regras de segurança */}
          <div className="flex items-center justify-between gap-4 border border-[#C9A03B]/45 bg-[#FAF6EF] p-4">
            <div className="flex items-start gap-3">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#A6822A]" />
              <div>
                <p className="text-sm font-medium text-[#222222]">Administrador principal</p>
                <p className="text-xs text-[#4A4844]">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A6822A]">
              Permanente
            </span>
          </div>

          {admins.map((admin) => (
            <div
              key={admin.uid}
              className="flex flex-wrap items-center justify-between gap-4 border border-[#E6DFD3] p-4"
            >
              <div>
                <p className="text-sm font-medium text-[#222222]">{admin.name}</p>
                <p className="text-xs text-[#4A4844]">{admin.email}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[#6E675F]">UID: {admin.uid}</p>
              </div>

              {admin.uid !== user?.uid && (
                <div>
                  {confirmRemoveUid === admin.uid ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRemove(admin.uid)}
                        className="bg-[#8B2E2E] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF]"
                      >
                        Remover
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveUid(null)}
                        className="border border-[#E6DFD3] px-2.5 py-1.5 text-xs text-[#4A4844]"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveUid(admin.uid)}
                      className="inline-flex items-center gap-1 border border-[#E6DFD3] px-3 py-1.5 text-xs text-[#6E675F] hover:border-[#8B2E2E] hover:text-[#8B2E2E]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Revogar</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
