import { useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { AppLink, RouterProvider, useRouter } from './context/RouterContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { WhatsAppProvider } from './context/WhatsAppContext';
import { REGIONAL_CITIES } from './data/regions';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdvertisePropertyPage } from './pages/AdvertisePropertyPage';
import { CatalogPage } from './pages/CatalogPage';
import { CityGuidePage } from './pages/CityGuidePage';
import { ContactPage } from './pages/ContactPage';
import { DevelopmentsPage } from './pages/DevelopmentsPage';
import { FavoritesComparePage } from './pages/FavoritesComparePage';
import { HomePage } from './pages/HomePage';
import { PrivacyPolicyPage, TermsOfUsePage } from './pages/LegalAndAdminPages';
import { McmvPage } from './pages/McmvPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';

function NotFoundView() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
        Página não encontrada
      </p>
      <h1 className="mt-3 font-serif text-4xl font-medium text-[#222222]">
        O endereço acessado não foi localizado
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#4A4844]">
        Volte para a página inicial ou explore nosso catálogo de imóveis na região.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <AppLink
          to="/"
          className="inline-flex min-h-[44px] items-center bg-[#222222] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#3A3835]"
        >
          Ir para o início
        </AppLink>
        <AppLink
          to="/imoveis"
          className="inline-flex min-h-[44px] items-center border border-[#222222] px-6 py-3 text-xs font-medium uppercase tracking-[0.1em] text-[#222222] hover:bg-[#FFFFFF]"
        >
          Ver imóveis
        </AppLink>
      </div>
    </div>
  );
}

function PageContent() {
  const { pathname } = useRouter();

  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  useEffect(() => {
    const titles: Record<string, string> = {
      '/': 'CLC Imobiliária — Novos endereços. Novos caminhos.',
      '/comprar': 'Comprar Imóveis — CLC Imobiliária',
      '/alugar': 'Alugar Imóveis — CLC Imobiliária',
      '/terrenos': 'Terrenos e Loteamentos — CLC Imobiliária',
      '/lancamentos': 'Lançamentos e Parcerias — CLC Imobiliária',
      '/minha-casa-minha-vida': 'Minha Casa, Minha Vida — Guia, Simulador e FAQ | CLC Imobiliária',
      '/favoritos': 'Favoritos e Comparador de Imóveis — CLC Imobiliária',
      '/imoveis': 'Catálogo de Imóveis — CLC Imobiliária',
      '/anuncie': 'Anuncie seu Imóvel — CLC Imobiliária',
      '/sobre': 'Sobre Nós — CLC Imobiliária',
      '/contato': 'Contato — CLC Imobiliária',
      '/privacidade': 'Política de Privacidade — CLC Imobiliária',
      '/termos': 'Termos de Uso — CLC Imobiliária',
      '/acesso-restrito': 'Painel Administrativo — CLC Imobiliária',
      '/admin': 'Painel Administrativo — CLC Imobiliária',
    };
    if (normalized.startsWith('/imovel/')) {
      document.title = 'Detalhes do Imóvel — CLC Imobiliária';
    } else if (normalized.startsWith('/lancamentos/')) {
      document.title = 'Empreendimento — CLC Imobiliária';
    } else if (normalized.startsWith('/regiao/')) {
      const slug = decodeURIComponent(normalized.replace('/regiao/', ''));
      const city = REGIONAL_CITIES.find((c) => c.slug === slug);
      document.title = city
        ? `Imóveis em ${city.name} (${city.state}) — CLC Imobiliária`
        : 'Região de Atuação — CLC Imobiliária';
    } else {
      document.title = titles[normalized] ?? 'CLC Imobiliária — Novos endereços. Novos caminhos.';
    }
  }, [normalized]);

  if (normalized === '/') {
    return <HomePage />;
  }
  if (normalized === '/comprar') {
    return <CatalogPage mode="comprar" />;
  }
  if (normalized === '/alugar') {
    return <CatalogPage mode="alugar" />;
  }
  if (normalized === '/terrenos') {
    return <CatalogPage mode="terrenos" />;
  }
  if (normalized === '/imoveis') {
    return <CatalogPage mode="todos" />;
  }
  if (normalized.startsWith('/imovel/')) {
    const slug = decodeURIComponent(normalized.replace('/imovel/', ''));
    return <PropertyDetailPage slug={slug} />;
  }
  if (normalized === '/lancamentos') {
    return <DevelopmentsPage />;
  }
  if (normalized.startsWith('/lancamentos/')) {
    const slug = decodeURIComponent(normalized.replace('/lancamentos/', ''));
    return <DevelopmentsPage selectedSlug={slug} />;
  }
  if (normalized === '/minha-casa-minha-vida') {
    return <McmvPage />;
  }
  if (normalized === '/favoritos') {
    return <FavoritesComparePage />;
  }
  if (normalized.startsWith('/regiao/')) {
    const slug = decodeURIComponent(normalized.replace('/regiao/', ''));
    return <CityGuidePage citySlug={slug} />;
  }
  if (normalized === '/anuncie') {
    return <AdvertisePropertyPage />;
  }
  if (normalized === '/sobre') {
    return <AboutPage />;
  }
  if (normalized === '/contato') {
    return <ContactPage />;
  }
  if (normalized === '/privacidade') {
    return <PrivacyPolicyPage />;
  }
  if (normalized === '/termos') {
    return <TermsOfUsePage />;
  }
  if (normalized === '/acesso-restrito' || normalized === '/admin') {
    return <AdminDashboardPage />;
  }

  return <NotFoundView />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SiteSettingsProvider>
          <RouterProvider>
            <FavoritesProvider>
              <WhatsAppProvider>
                <div className="flex min-h-screen flex-col bg-[#FAF6EF] text-[#222222]">
                  <Header />
                  <main className="flex-1">
                    <PageContent />
                  </main>
                  <Footer />
                </div>
              </WhatsAppProvider>
            </FavoritesProvider>
          </RouterProvider>
        </SiteSettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
