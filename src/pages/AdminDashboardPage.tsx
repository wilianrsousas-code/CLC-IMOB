import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  Inbox,
  Lock,
  LogOut,
  Megaphone,
  RefreshCw,
  Settings,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { ClcLogo } from '../components/ClcLogo';
import { AdminCampaignsTab } from '../components/admin/AdminCampaignsTab';
import { AdminLeadsTab } from '../components/admin/AdminLeadsTab';
import { AdminPropertiesTab } from '../components/admin/AdminPropertiesTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { AdminTeamTab } from '../components/admin/AdminTeamTab';
import { useAuth } from '../context/AuthContext';
import { AppLink } from '../context/RouterContext';
import {
  subscribeAdminsList,
  subscribeAllPropertiesAdmin,
  subscribeCampaignsAdmin,
  subscribeLeadsAdmin,
} from '../services/firestoreService';
import {
  AdminUserRecord,
  CampaignRecord,
  LeadRecord,
  ManagedPropertyRecord,
} from '../types/admin';

type AdminTab = 'imoveis' | 'campanhas' | 'leads' | 'configuracoes' | 'equipe';

export function AdminDashboardPage() {
  const {
    user,
    authReady,
    isAdmin,
    checkingAdmin,
    authError,
    signInWithGoogle,
    signOutUser,
    recheckAdmin,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('imoveis');
  const [properties, setProperties] = useState<ManagedPropertyRecord[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [syncError, setSyncError] = useState('');
  const [copiedUid, setCopiedUid] = useState(false);

  // Subscriptions ativas APENAS quando authReady && isAdmin === true
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    setSyncError('');

    const onSubError = () => {
      setSyncError(
        'Algumas coleções não puderam ser sincronizadas. Verifique sua conexão e permissões.'
      );
    };

    const unsubProperties = subscribeAllPropertiesAdmin(setProperties, onSubError);
    const unsubCampaigns = subscribeCampaignsAdmin(setCampaigns, onSubError);
    const unsubLeads = subscribeLeadsAdmin(setLeads, onSubError);
    const unsubAdmins = subscribeAdminsList(setAdmins, onSubError);

    return () => {
      unsubProperties();
      unsubCampaigns();
      unsubLeads();
      unsubAdmins();
    };
  }, [authReady, isAdmin]);

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2600);
    } catch {
      setCopiedUid(false);
    }
  };

  // Estado 1: Verificando sessão
  if (!authReady || checkingAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
          Área Administrativa Novo Solo
        </p>
        <p className="mt-3 font-serif text-2xl text-[#3B2614]">Verificando credenciais...</p>
      </div>
    );
  }

  // Estado 2: Visitante não autenticado (Tela de Login)
  if (!user) {
    return (
      <div className="bg-[#FCF5EE] px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-md border border-[#E8DDCD] bg-[#FFFFFF] p-8 sm:p-10">
          <div className="flex justify-center">
            <ClcLogo />
          </div>

          <div className="mt-7 border-t border-[#E8DDCD] pt-7 text-center">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
              Acesso Restrito
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium text-[#3B2614]">
              Painel Administrativo
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5A4A3C]">
              Entre com sua conta Google autorizada para gerenciar imóveis, campanhas, canais
              oficiais e atendimentos da Novo Solo.
            </p>
          </div>

          {authError && (
            <p
              role="alert"
              className="mt-5 border border-[#8B2E2E]/30 bg-[#FFF7F7] px-3.5 py-2.5 text-xs text-[#8B2E2E]"
            >
              {authError}
            </p>
          )}

          <div className="mt-7 space-y-3">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="flex min-h-[48px] w-full items-center justify-center gap-2.5 bg-[#3B2614] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] transition-colors hover:bg-[#4A3626]"
            >
              <Lock className="h-4 w-4 text-[#EBC79A]" />
              <span>Entrar com conta Google</span>
            </button>

            <AppLink
              to="/"
              className="flex min-h-[44px] w-full items-center justify-center border border-[#E8DDCD] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#5A4A3C] hover:border-[#3B2614] hover:text-[#3B2614]"
            >
              Voltar ao site público
            </AppLink>
          </div>
        </div>
      </div>
    );
  }

  // Estado 3: Autenticado com Google, porém ainda não está na lista de administradores
  if (!isAdmin) {
    return (
      <div className="bg-[#FCF5EE] px-4 py-16 sm:py-24">
        <div className="mx-auto max-w-lg border border-[#E8DDCD] bg-[#FFFFFF] p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-1 h-6 w-6 shrink-0 text-[#8F5A22]" />
            <div>
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8F5A22]">
                Autorização pendente
              </p>
              <h1 className="mt-1 font-serif text-3xl font-medium text-[#3B2614]">
                Conta ainda não autorizada
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#5A4A3C]">
                Você entrou como <strong className="text-[#3B2614]">{user.email}</strong>, mas esta
                conta ainda não foi adicionada à equipe administrativa da Novo Solo.
              </p>
            </div>
          </div>

          <div className="border border-[#E8DDCD] bg-[#FCF5EE] p-4 space-y-2">
            <p className="text-xs font-medium text-[#3B2614]">
              Peça para o administrador cadastrar o seu e-mail ({user.email}) na aba Equipe. Depois,
              é só clicar em "Verificar acesso novamente". Se ele pedir um código, é este:
            </p>
            <div className="flex items-center justify-between gap-2 bg-[#FFFFFF] border border-[#E8DDCD] px-3 py-2">
              <code className="text-xs font-mono text-[#3B2614] break-all">{user.uid}</code>
              <button
                type="button"
                onClick={handleCopyUid}
                className="inline-flex shrink-0 items-center gap-1.5 border border-[#3B2614] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#3B2614] hover:bg-[#FCF5EE]"
              >
                {copiedUid ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#8F5A22]" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar meu UID</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={recheckAdmin}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#3B2614] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#4A3626]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#EBC79A]" />
              <span>Verificar acesso novamente</span>
            </button>
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#3B2614] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#3B2614] hover:bg-[#FCF5EE]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Trocar conta</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Estado 4: Administrador autenticado e autorizado
  const publishedCount = properties.filter((p) => p.published).length;
  const draftCount = properties.length - publishedCount;
  const activeCampaignsCount = campaigns.filter((c) => c.active).length;
  const newLeadsCount = leads.filter((l) => l.status === 'novo').length;

  const tabs: { id: AdminTab; label: string; count?: number; icon: typeof Building2 }[] = [
    { id: 'imoveis', label: 'Imóveis', count: properties.length, icon: Building2 },
    { id: 'campanhas', label: 'Campanhas', count: activeCampaignsCount, icon: Megaphone },
    { id: 'leads', label: 'Atendimentos', count: newLeadsCount, icon: Inbox },
    { id: 'configuracoes', label: 'Configurações & Marca', icon: Settings },
    { id: 'equipe', label: 'Equipe e Acessos', count: admins.length + 1, icon: Users },
  ];

  return (
    <div className="bg-[#FCF5EE] pb-20">
      {/* Cabeçalho do Painel Administrativo */}
      <section className="border-b border-[#E8DDCD] bg-[#FFFFFF] py-8">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
                Painel de Gestão · Novo Solo
              </p>
              <h1 className="mt-1 font-serif text-3xl font-medium text-[#3B2614] sm:text-4xl">
                Central Administrativa
              </h1>
              <p className="mt-1 text-xs text-[#6B5B4B]">
                Conectado como <span className="font-medium text-[#3B2614]">{user.email}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <AppLink
                to="/"
                className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#E8DDCD] bg-[#FCF5EE] px-4 py-2 text-xs font-medium uppercase tracking-[0.1em] text-[#3B2614] hover:border-[#3B2614]"
              >
                <span>Ver site público</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </AppLink>
              <button
                type="button"
                onClick={signOutUser}
                className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#3B2614] px-4 py-2 text-xs font-medium uppercase tracking-[0.1em] text-[#3B2614] hover:bg-[#3B2614] hover:text-[#FFFFFF]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sair</span>
              </button>
            </div>
          </div>

          {/* Indicadores rápidos */}
          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4 tabular-nums">
            <div className="border border-[#E8DDCD] bg-[#FCF5EE]/60 p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B5B4B]">
                Imóveis publicados
              </p>
              <p className="mt-1 font-serif text-3xl font-medium text-[#3B2614]">
                {publishedCount}
              </p>
            </div>
            <div className="border border-[#E8DDCD] bg-[#FCF5EE]/60 p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B5B4B]">
                Rascunhos salvos
              </p>
              <p className="mt-1 font-serif text-3xl font-medium text-[#3B2614]">{draftCount}</p>
            </div>
            <div className="border border-[#E8DDCD] bg-[#FCF5EE]/60 p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B5B4B]">
                Campanhas ativas
              </p>
              <p className="mt-1 font-serif text-3xl font-medium text-[#3B2614]">
                {activeCampaignsCount}
              </p>
            </div>
            <div className="border border-[#E8DDCD] bg-[#FCF5EE]/60 p-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#6B5B4B]">
                Novos atendimentos
              </p>
              <p className="mt-1 font-serif text-3xl font-medium text-[#8F5A22]">{newLeadsCount}</p>
            </div>
          </div>

          {/* Navegação por abas */}
          <nav
            aria-label="Seções do painel administrativo"
            className="mt-7 -mb-8 flex gap-6 overflow-x-auto border-t border-[#F4EADC] pt-3"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 border-b-2 pb-4 text-xs font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-[#C3853A] text-[#3B2614]'
                      : 'border-transparent text-[#6B5B4B] hover:text-[#3B2614]'
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#8F5A22]" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span className="tabular-nums text-[11px] font-normal text-[#6B5B4B]">
                      ({tab.count})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Conteúdo da aba selecionada */}
      <div className="mx-auto max-w-[1440px] px-4 pt-8 sm:px-6 lg:px-10">
        {syncError && (
          <div
            role="alert"
            className="mb-6 border border-[#8B2E2E]/40 bg-[#FFF7F7] px-4 py-3 text-xs text-[#8B2E2E]"
          >
            {syncError}
          </div>
        )}

        {activeTab === 'imoveis' && <AdminPropertiesTab properties={properties} />}
        {activeTab === 'campanhas' && <AdminCampaignsTab campaigns={campaigns} />}
        {activeTab === 'leads' && <AdminLeadsTab leads={leads} />}
        {activeTab === 'configuracoes' && <AdminSettingsTab />}
        {activeTab === 'equipe' && <AdminTeamTab admins={admins} />}
      </div>
    </div>
  );
}
