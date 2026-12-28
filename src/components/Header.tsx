import { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { AppLink, useRouter } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { ClcLogo } from './ClcLogo';

const NAV_ITEMS = [
  { label: 'Início', to: '/' },
  { label: 'Comprar', to: '/comprar' },
  { label: 'Alugar', to: '/alugar' },
  { label: 'Terrenos', to: '/terrenos' },
  { label: 'Lançamentos', to: '/lancamentos' },
  { label: 'MCMV', to: '/minha-casa-minha-vida' },
  { label: 'Anuncie seu imóvel', to: '/anuncie' },
  { label: 'Sobre nós', to: '/sobre' },
  { label: 'Contato', to: '/contato' },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useRouter();
  const { openWhatsApp } = useWhatsApp();

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  const handleOpenWhatsApp = () => {
    setMobileOpen(false);
    openWhatsApp({
      subject: 'Atendimento via WhatsApp',
      message:
        'Olá, equipe Novo Solo! Gostaria de receber atendimento para encontrar uma oportunidade imobiliária na região.',
    });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DDCD] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 lg:h-20 lg:px-10">
        {/* Zona 1: Logotipo oficial Novo Solo */}
        <AppLink
          to="/"
          aria-label="Novo Solo — Página inicial"
          className="shrink-0 whitespace-nowrap focus-visible:outline-[#C3853A]"
          onClick={() => setMobileOpen(false)}
        >
          <ClcLogo variant="dark" compact={false} />
        </AppLink>

        {/* Zona 2: Menu principal em linha única */}
        <nav
          aria-label="Navegação principal"
          className="hidden xl:flex items-center gap-4 2xl:gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.to);
            return (
              <AppLink
                key={item.to}
                to={item.to}
                className={`relative py-2 text-[13px] font-medium tracking-[0.02em] transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#3B2614] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#C3853A]'
                    : 'text-[#5A4A3C] hover:text-[#3B2614]'
                }`}
              >
                {item.label}
              </AppLink>
            );
          })}
        </nav>

        {/* Zona 3: Botão destacado de atendimento via WhatsApp + Menu mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleOpenWhatsApp}
            className="hidden sm:inline-flex items-center gap-2 bg-[#3B2614] px-4 py-2.5 text-xs font-medium tracking-[0.08em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626] whitespace-nowrap shrink-0"
          >
            <MessageCircle className="h-4 w-4 text-[#EBC79A]" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#E8DDCD] text-[#3B2614] transition-colors hover:border-[#3B2614] xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu compacto responsivo para celular e tablet */}
      {mobileOpen && (
        <div className="border-t border-[#E8DDCD] bg-[#FFFFFF] xl:hidden">
          <nav
            aria-label="Navegação móvel"
            className="mx-auto flex max-w-[1440px] flex-col px-4 py-4 sm:px-6"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to);
              return (
                <AppLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center justify-between border-b border-[#F4EADC] py-2.5 text-sm transition-colors ${
                    active ? 'font-semibold text-[#8F5A22]' : 'font-normal text-[#3B2614]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="h-1.5 w-1.5 bg-[#C3853A]" aria-hidden="true" />}
                </AppLink>
              );
            })}

            <div className="pt-4">
              <button
                type="button"
                onClick={handleOpenWhatsApp}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#3B2614] px-5 py-3 text-xs font-medium tracking-[0.1em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626]"
              >
                <MessageCircle className="h-4 w-4 text-[#EBC79A]" />
                <span>Atendimento via WhatsApp</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
