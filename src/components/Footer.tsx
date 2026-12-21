import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { REGIONAL_CITIES } from '../data/regions';
import { AppLink } from '../context/RouterContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { ClcLogo } from './ClcLogo';

export function Footer() {
  const { openWhatsApp } = useWhatsApp();
  const { settings } = useSiteSettings();
  const currentYear = new Date().getFullYear();

  const hasConfiguredContactDetails = Boolean(
    settings.phoneDisplay ||
      settings.contactEmail ||
      settings.officeAddress ||
      settings.officeHours
  );

  return (
    <footer className="border-t border-[#E6DFD3] bg-[#222222] text-[#FAF6EF]">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Coluna institucional e logo */}
          <div className="lg:col-span-4 space-y-5">
            <AppLink to="/" aria-label="CLC Imobiliária — Início" className="inline-block">
              <ClcLogo variant="light" />
            </AppLink>
            <p className="font-serif text-xl italic text-[#E5CCA0]">
              {siteConfig.brand.slogan}
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-[#FAF6EF]/75">
              Intermediação de compra, venda e locação de imóveis, terrenos e oportunidades
              imobiliárias na região da Bacia do Juqueri e municípios próximos.
            </p>

            {/* Redes sociais: exibidas somente quando configuradas */}
            {settings.socialLinks.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#E5CCA0]/80">
                  Redes sociais
                </p>
                <div className="mt-3 flex flex-wrap gap-4">
                  {settings.socialLinks.map((social) => (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#FAF6EF]/80 transition-colors hover:text-[#E5CCA0]"
                    >
                      <span>{social.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Menu de navegação */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-sans text-xs font-semibold tracking-[0.16em] uppercase text-[#E5CCA0]">
              Navegação
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF6EF]/80">
              <li>
                <AppLink to="/" className="transition-colors hover:text-[#FFFFFF]">
                  Início
                </AppLink>
              </li>
              <li>
                <AppLink to="/comprar" className="transition-colors hover:text-[#FFFFFF]">
                  Comprar
                </AppLink>
              </li>
              <li>
                <AppLink to="/alugar" className="transition-colors hover:text-[#FFFFFF]">
                  Alugar
                </AppLink>
              </li>
              <li>
                <AppLink to="/terrenos" className="transition-colors hover:text-[#FFFFFF]">
                  Terrenos
                </AppLink>
              </li>
              <li>
                <AppLink to="/lancamentos" className="transition-colors hover:text-[#FFFFFF]">
                  Lançamentos
                </AppLink>
              </li>
              <li>
                <AppLink to="/sobre" className="transition-colors hover:text-[#FFFFFF]">
                  Sobre nós
                </AppLink>
              </li>
              <li>
                <AppLink to="/contato" className="transition-colors hover:text-[#FFFFFF]">
                  Contato
                </AppLink>
              </li>
            </ul>
          </div>

          {/* Serviços imobiliários */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-sans text-xs font-semibold tracking-[0.16em] uppercase text-[#E5CCA0]">
              Serviços
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF6EF]/80">
              <li>
                <AppLink to="/comprar?tipo=casa" className="transition-colors hover:text-[#FFFFFF]">
                  Compra e venda de casas
                </AppLink>
              </li>
              <li>
                <AppLink to="/comprar?tipo=apartamento" className="transition-colors hover:text-[#FFFFFF]">
                  Apartamentos
                </AppLink>
              </li>
              <li>
                <AppLink to="/alugar" className="transition-colors hover:text-[#FFFFFF]">
                  Locação residencial e comercial
                </AppLink>
              </li>
              <li>
                <AppLink to="/terrenos" className="transition-colors hover:text-[#FFFFFF]">
                  Terrenos e loteamentos
                </AppLink>
              </li>
              <li>
                <AppLink to="/lancamentos" className="transition-colors hover:text-[#FFFFFF]">
                  Empreendimentos parceiros
                </AppLink>
              </li>
              <li>
                <AppLink
                  to="/minha-casa-minha-vida"
                  className="transition-colors hover:text-[#FFFFFF]"
                >
                  Minha Casa, Minha Vida
                </AppLink>
              </li>
              <li>
                <AppLink to="/favoritos" className="transition-colors hover:text-[#FFFFFF]">
                  Favoritos e Comparador
                </AppLink>
              </li>
              <li>
                <AppLink to="/anuncie" className="transition-colors hover:text-[#FFFFFF]">
                  Anuncie seu imóvel
                </AppLink>
              </li>
            </ul>
          </div>

          {/* Cidades atendidas */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-sans text-xs font-semibold tracking-[0.16em] uppercase text-[#E5CCA0]">
              Cidades atendidas
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FAF6EF]/80">
              {REGIONAL_CITIES.map((city) => (
                <li key={city.slug}>
                  <AppLink
                    to={`/regiao/${city.slug}`}
                    className="transition-colors hover:text-[#FFFFFF]"
                  >
                    {city.name}, {city.state}
                  </AppLink>
                </li>
              ))}
              <li className="pt-1 text-xs text-[#FAF6EF]/55">
                Bacia do Juqueri e municípios próximos
              </li>
            </ul>
          </div>

          {/* Contato comercial e identificação profissional */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-sans text-xs font-semibold tracking-[0.16em] uppercase text-[#E5CCA0]">
              Atendimento
            </h3>

            <button
              type="button"
              onClick={() =>
                openWhatsApp({
                  subject: 'Contato comercial — CLC Imobiliária',
                  message:
                    'Olá! Vim pelo site da CLC Imobiliária e gostaria de conversar com um consultor.',
                })
              }
              className="inline-flex w-full items-center justify-center gap-2 border border-[#C9A03B] px-4 py-2.5 text-xs font-medium tracking-[0.1em] uppercase text-[#E5CCA0] transition-colors hover:bg-[#C9A03B] hover:text-[#222222] whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </button>

            {hasConfiguredContactDetails ? (
              <ul className="space-y-2.5 pt-1 text-xs leading-relaxed text-[#FAF6EF]/80">
                {settings.phoneDisplay && (
                  <li className="flex items-start gap-2">
                    <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A03B]" />
                    <span>{settings.phoneDisplay}</span>
                  </li>
                )}
                {settings.contactEmail && (
                  <li className="flex items-start gap-2">
                    <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A03B]" />
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="break-all hover:text-[#FFFFFF]"
                    >
                      {settings.contactEmail}
                    </a>
                  </li>
                )}
                {settings.officeAddress && (
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A03B]" />
                    <span>{settings.officeAddress}</span>
                  </li>
                )}
                {settings.officeHours && (
                  <li className="text-[#FAF6EF]/60">{settings.officeHours}</li>
                )}
              </ul>
            ) : (
              <p className="text-xs leading-relaxed text-[#FAF6EF]/65">
                Canais telefônicos e endereço comercial serão exibidos aqui assim que confirmados
                no painel administrativo.
              </p>
            )}
          </div>
        </div>

        {/* Barra inferior: CRECI / identificação profissional e links legais */}
        <div className="mt-12 flex flex-col gap-4 border-t border-[#FAF6EF]/15 pt-7 text-xs text-[#FAF6EF]/65 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p>© {currentYear} CLC Imobiliária. Todos os direitos reservados.</p>
            <p className="text-[#FAF6EF]/55">
              {settings.creci || settings.responsibleName ? (
                <>
                  {settings.responsibleName && <span>{settings.responsibleName}</span>}
                  {settings.responsibleName && settings.creci && (
                    <span aria-hidden="true"> · </span>
                  )}
                  {settings.creci && <span>CRECI {settings.creci}</span>}
                </>
              ) : (
                <span>Identificação profissional e registro CRECI reservados para divulgação oficial.</span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <AppLink to="/privacidade" className="transition-colors hover:text-[#FAF6EF]">
              Política de Privacidade
            </AppLink>
            <AppLink to="/termos" className="transition-colors hover:text-[#FAF6EF]">
              Termos de Uso
            </AppLink>
            <AppLink to="/acesso-restrito" className="transition-colors hover:text-[#FAF6EF]">
              Área Administrativa
            </AppLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
