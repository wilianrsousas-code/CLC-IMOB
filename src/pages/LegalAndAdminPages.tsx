import React from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { legalInfo } from '../config/legal';
import { AppLink } from '../context/RouterContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { isAnalyticsConfigured, openCookiePreferences } from '../services/analytics';

/**
 * POLÍTICA DE PRIVACIDADE — MINUTA PARA REVISÃO JURÍDICA.
 * Texto escrito para cumprir a LGPD (Lei 13.709/2018) com o que o site faz hoje.
 * Antes de considerar definitiva, um advogado deve revisar. Os dados da empresa
 * (razão social, CNPJ, CRECI-J, encarregado, prazo de guarda) vêm de src/config/legal.ts.
 */
function PolicySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="font-serif text-2xl font-medium text-[#3B2614]">{title}</h2>
      {children}
    </section>
  );
}

const PENDING = 'será publicado aqui assim que confirmado';

export function PrivacyPolicyPage() {
  const { settings } = useSiteSettings();
  const contactEmail = legalInfo.dataOfficerEmail || settings.contactEmail;
  const whatsappDigits = settings.whatsappNumber;

  return (
    <div className="bg-[#FCF5EE] pb-20">
      <section className="border-b border-[#E8DDCD] bg-[#FFFFFF] py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
            Transparência e Proteção de Dados
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#3B2614]">
            Política de Privacidade
          </h1>
          <p className="mt-3 text-sm text-[#5A4A3C]">
            Como a Novo Solo trata os dados pessoais de quem usa este site, de acordo com a Lei
            Geral de Proteção de Dados Pessoais (LGPD, Lei nº 13.709/2018).
          </p>
          <p className="mt-2 text-xs text-[#6B5B4B]">Última atualização: {legalInfo.policyUpdatedAt}.</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
        <div className="space-y-8 border border-[#E8DDCD] bg-[#FFFFFF] p-7 text-sm leading-[1.8] text-[#5A4A3C] sm:p-10">
          <PolicySection title="1. Quem é responsável pelos seus dados">
            <p>
              A responsável pelo tratamento (controladora) é a Novo Solo
              {legalInfo.companyName ? `, razão social ${legalInfo.companyName}` : ''}.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>CNPJ: {legalInfo.cnpj || PENDING}.</li>
              <li>CRECI da empresa (CRECI-J): {legalInfo.creciJuridico || PENDING}.</li>
              {settings.creci && (
                <li>
                  Corretora responsável: {settings.responsibleName ? `${settings.responsibleName}, ` : ''}
                  CRECI {settings.creci}.
                </li>
              )}
              <li>Endereço: {legalInfo.address || settings.officeAddress || PENDING}.</li>
            </ul>
          </PolicySection>

          <PolicySection title="2. Quais dados coletamos">
            <p>Coletamos apenas o que é preciso para atender você:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong className="font-semibold text-[#3B2614]">Formulários do site</strong>{' '}
                (contato, interesse em imóvel, visita, lançamentos e anúncio de imóvel): pedem só
                o seu primeiro nome e a sua mensagem. Ao enviar, o WhatsApp abre no seu aparelho
                com a mensagem pronta para a Novo Solo, e você decide se manda. O site não guarda
                esses dados em nenhum banco.
              </li>
              <li>
                <strong className="font-semibold text-[#3B2614]">Conversa no WhatsApp</strong>: se
                você enviar a mensagem, a Novo Solo recebe seu nome, seu número de WhatsApp e o que
                você escreveu, para responder ao seu pedido.
              </li>
              <li>
                <strong className="font-semibold text-[#3B2614]">Favoritos e comparação</strong>:
                ficam guardados só no seu navegador (armazenamento local). Não recebemos essa lista.
              </li>
              <li>
                <strong className="font-semibold text-[#3B2614]">Medição de visitas</strong>, só se
                você aceitar no aviso de cookies: páginas vistas, imóveis abertos, cliques no
                WhatsApp, buscas feitas no site, tipo de aparelho e localização aproximada, pelo
                Google Analytics. Nome, telefone, e-mail e mensagem nunca são enviados ao Google.
              </li>
              <li>
                <strong className="font-semibold text-[#3B2614]">Equipe da Novo Solo</strong>: quem
                trabalha no painel de anúncios entra com a conta Google. Guardamos o nome e o e-mail
                dessa pessoa só para liberar o acesso. Visitantes do site não fazem login.
              </li>
              <li>
                <strong className="font-semibold text-[#3B2614]">Registros técnicos</strong>: a
                hospedagem registra dados como endereço IP, data e hora de acesso, para segurança
                do site.
              </li>
            </ul>
            <p>
              Não pedimos CPF, documentos ou dados bancários pelo site. Esses documentos só são
              tratados depois, no atendimento, se você seguir com uma negociação.
            </p>
          </PolicySection>

          <PolicySection title="3. Para que usamos e com qual base legal">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Responder sua mensagem no WhatsApp, enviar informações de imóveis e agendar
                visitas: a pedido seu, para procedimentos anteriores a um contrato (LGPD, art. 7º,
                V).
              </li>
              <li>
                Medição de visitas com Google Analytics: seu consentimento (art. 7º, I), que pode
                ser retirado a qualquer momento.
              </li>
              <li>
                Controle de acesso da equipe ao painel: legítimo interesse (art. 7º, IX).
              </li>
              <li>
                Segurança do site e prevenção de fraudes: legítimo interesse (art. 7º, IX) e
                guarda de registros de acesso exigida pelo Marco Civil da Internet (Lei nº
                12.965/2014).
              </li>
              <li>
                Cumprir obrigações legais ou regulatórias da atividade imobiliária, quando houver
                (art. 7º, II).
              </li>
            </ul>
            <p>Não vendemos nem alugamos seus dados, e não os usamos para outras finalidades.</p>
          </PolicySection>

          <PolicySection title="4. Com quem os dados são compartilhados">
            <p>Usamos serviços de terceiros que tratam dados em nosso nome (operadores):</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Google Firebase: guarda os anúncios e as fotos dos imóveis e faz o login da equipe.
                Não guarda dados de visitantes.
              </li>
              <li>Netlify: hospedagem do site.</li>
              <li>Google Analytics: medição de visitas, só com seu consentimento.</li>
              <li>
                WhatsApp (Meta): é por onde os pedidos chegam. A conversa também segue as regras
                do próprio WhatsApp.
              </li>
            </ul>
            <p>
              Também podemos compartilhar dados com proprietários, construtoras ou bancos apenas
              quando for necessário para o atendimento que você pediu, ou quando a lei ou uma
              autoridade exigir.
            </p>
          </PolicySection>

          <PolicySection title="5. Transferência para fora do Brasil">
            <p>
              Os serviços acima podem guardar dados em servidores fora do Brasil. Nesses casos, a
              transferência segue o art. 33 da LGPD, com empresas que adotam medidas de proteção
              compatíveis com a lei brasileira.
            </p>
          </PolicySection>

          <PolicySection title="6. Por quanto tempo guardamos">
            <p>
              O site não guarda os dados dos formulários. As conversas no WhatsApp são guardadas{' '}
              {legalInfo.leadRetention || 'pelo tempo necessário para o atendimento (prazo exato a ser publicado aqui)'}
              . Depois disso, são apagadas, salvo quando a lei exigir guarda por mais tempo.
              Registros técnicos de acesso ficam com a hospedagem pelo prazo que ela define e, quando
              a lei exigir, pelo prazo do Marco Civil da Internet (6 meses). As fotos e os anúncios
              ficam no banco enquanto o imóvel estiver cadastrado.
            </p>
          </PolicySection>

          <PolicySection title="7. Seus direitos">
            <p>Pela LGPD (art. 18), você pode pedir a qualquer momento:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>confirmação de que tratamos seus dados e acesso a eles;</li>
              <li>correção de dados incompletos, errados ou desatualizados;</li>
              <li>anonimização, bloqueio ou eliminação de dados desnecessários ou excessivos;</li>
              <li>portabilidade dos dados a outro fornecedor;</li>
              <li>eliminação dos dados tratados com seu consentimento;</li>
              <li>informação sobre com quem compartilhamos seus dados;</li>
              <li>revogação do consentimento.</li>
            </ul>
            <p>
              Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD). Para
              exercer qualquer direito, use o canal da seção 9. Respondemos em até 15 dias.
            </p>
          </PolicySection>

          <PolicySection title="8. Cookies e armazenamento no navegador">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Necessários: guardam sua escolha sobre cookies e sua lista de favoritos e
                comparação. Ficam só no seu navegador.
              </li>
              <li>
                Medição (Google Analytics, cookies que começam com "_ga"): só são criados se você
                clicar em "Aceitar". Se recusar, o site funciona normalmente.
              </li>
            </ul>
            {isAnalyticsConfigured && (
              <p>
                Para mudar sua escolha, use{' '}
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className="font-medium text-[#3B2614] underline underline-offset-4 hover:text-[#8F5A22]"
                >
                  Preferências de cookies
                </button>
                . Ao recusar, a medição para na hora e os cookies do Google Analytics deste site são
                apagados.
              </p>
            )}
          </PolicySection>

          <PolicySection title="9. Canal para assuntos de dados pessoais">
            <ul className="list-disc space-y-1 pl-5">
              {legalInfo.dataOfficerName && <li>Responsável: {legalInfo.dataOfficerName}.</li>}
              <li>
                E-mail:{' '}
                {contactEmail ? (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="font-medium text-[#3B2614] underline underline-offset-4"
                  >
                    {contactEmail}
                  </a>
                ) : (
                  PENDING
                )}
                .
              </li>
              {whatsappDigits && (
                <li>
                  WhatsApp: pelo botão de WhatsApp do site, informando que o assunto é dados
                  pessoais.
                </li>
              )}
            </ul>
            <p>Para sua segurança, podemos pedir uma confirmação de identidade antes de atender o pedido.</p>
          </PolicySection>

          <PolicySection title="10. Segurança">
            <p>
              O site usa conexão criptografada (HTTPS) e não guarda os dados dos formulários. O
              painel de anúncios só abre para a equipe autorizada, com login. Nenhum sistema
              é 100% imune, e se houver um incidente que possa trazer risco a você, comunicaremos
              você e a ANPD como pede a lei.
            </p>
          </PolicySection>

          <PolicySection title="11. Crianças e adolescentes">
            <p>
              O site é voltado a adultos interessados em imóveis e não coleta, de propósito, dados
              de menores de 18 anos.
            </p>
          </PolicySection>

          <PolicySection title="12. Mudanças nesta política">
            <p>
              Esta política pode ser atualizada. A data da última versão fica no topo da página.
            </p>
          </PolicySection>

          <div className="pt-4">
            <AppLink
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#3B2614] underline underline-offset-4 hover:text-[#8F5A22]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Voltar à página inicial</span>
            </AppLink>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TermsOfUsePage() {
  return (
    <div className="bg-[#FCF5EE] pb-20">
      <section className="border-b border-[#E8DDCD] bg-[#FFFFFF] py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
            Condições de Navegação
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#3B2614]">Termos de Uso</h1>
          <p className="mt-3 text-sm text-[#5A4A3C]">
            Orientações sobre o uso do site da Novo Solo
            {legalInfo.companyName ? ` (${legalInfo.companyName}` : ''}
            {legalInfo.companyName && legalInfo.cnpj ? `, CNPJ ${legalInfo.cnpj}` : ''}
            {legalInfo.companyName ? ')' : ''}.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
        <div className="space-y-6 border border-[#E8DDCD] bg-[#FFFFFF] p-7 text-sm leading-[1.8] text-[#5A4A3C] sm:p-10">
          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
              1. Natureza informativa dos anúncios
            </h2>
            <p>
              As informações de imóveis, metragens, disponibilidades, valores e condições
              comerciais divulgadas na plataforma têm caráter informativo e estão sujeitas a
              confirmação e atualização sem aviso prévio junto à Novo Solo e aos respectivos
              proprietários ou incorporadoras parceiras.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
              2. Como funciona o contato
            </h2>
            <p>
              O site apresenta imóveis e serviços de intermediação imobiliária da Novo Solo. Ele não
              faz vendas, reservas nem pagamentos online. Os formulários abrem uma conversa no
              WhatsApp da Novo Solo, e a negociação acontece diretamente com a corretora.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
              3. Imóveis ilustrativos
            </h2>
            <p>
              Imóveis e empreendimentos marcados com o selo "Imóvel ilustrativo" são apenas
              exemplos de como os anúncios aparecem no site. Fotos, medidas e valores desses
              exemplos não correspondem a imóveis disponíveis e não constituem oferta nem parceria
              com construtoras ou proprietários.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
              4. Simuladores
            </h2>
            <p>
              Os simuladores de financiamento e do Minha Casa, Minha Vida dão uma estimativa
              educativa. Não são proposta de crédito nem garantia de aprovação: valores, taxas e
              subsídios só são confirmados pela Caixa ou pelo banco na análise oficial.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
              5. Dados pessoais
            </h2>
            <p>
              O uso dos seus dados segue a{' '}
              <AppLink to="/privacidade" className="font-medium text-[#3B2614] underline underline-offset-4">
                Política de Privacidade
              </AppLink>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
              6. Área restrita
            </h2>
            <p>
              O painel de anúncios é de uso exclusivo da equipe autorizada pela Novo Solo, com login
              pela conta Google. Tentar acessar o painel sem autorização ou interferir no
              funcionamento do site não é permitido.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
              7. Propriedade intelectual
            </h2>
            <p>
              A identidade visual, o logotipo da Novo Solo, os textos institucionais e as fotos dos
              imóveis pertencem à Novo Solo ou aos seus parceiros e não podem ser reproduzidos
              comercialmente sem autorização.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
              8. Atualizações
            </h2>
            <p>
              Estes termos podem ser atualizados quando o site mudar. Última atualização:{' '}
              {legalInfo.policyUpdatedAt}.
            </p>
          </section>

          <div className="pt-4">
            <AppLink
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#3B2614] underline underline-offset-4 hover:text-[#8F5A22]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar à página inicial</span>
            </AppLink>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Página informativa de arquitetura para futura Área Administrativa autenticada.
 * Segue estritamente o princípio de segurança: não simula um painel administrativo
 * operacional sem autenticação real e regras de acesso configuradas no servidor/Firebase.
 */
export function AdminPortalInfoPage() {
  return (
    <div className="bg-[#FCF5EE] pb-20">
      <section className="border-b border-[#E8DDCD] bg-[#FFFFFF] py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
            Arquitetura Técnica · Acesso Restrito
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#3B2614]">
            Painel Administrativo Novo Solo
          </h1>
          <p className="mt-3 text-sm text-[#5A4A3C]">
            Estrutura preparada para gestão autenticada de imóveis, lançamentos e leads.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
        <div className="border border-[#E8DDCD] bg-[#FFFFFF] p-7 sm:p-10 space-y-6">
          <div className="flex items-start gap-3">
            <Lock className="mt-1 h-5 w-5 shrink-0 text-[#8F5A22]" />
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#3B2614]">
                Acesso desabilitado até ativação de autenticação segura
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5A4A3C]">
                Por segurança, esta primeira versão da plataforma não expõe um painel
                administrativo simulado no navegador. A camada de dados já está desacoplada por
                contratos TypeScript (<span className="font-medium text-[#3B2614]">PropertyRepository</span> e{' '}
                <span className="font-medium text-[#3B2614]">AdminPropertyWriteContract</span>)
                para receber autenticação real e persistência em nuvem na próxima etapa.
              </p>
            </div>
          </div>

          <div className="border-t border-[#F4EADC] pt-6">
            <h3 className="font-serif text-xl font-medium text-[#3B2614]">
              Capacidades previstas para a etapa autenticada
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#5A4A3C]">
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#C3853A]" aria-hidden="true" />
                <span>Autenticação de administradores e corretores com controle de permissões (Firebase Auth + Firestore Rules ou CRM).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#C3853A]" aria-hidden="true" />
                <span>Cadastro, edição, publicação, pausa e remoção de imóveis, terrenos e empreendimentos parceiros.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#C3853A]" aria-hidden="true" />
                <span>Upload seguro de fotografias, plantas e controle de leads recebidos pelo site.</span>
              </li>
            </ul>
          </div>

          <div className="pt-2">
            <AppLink
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#3B2614] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#4A3626]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Retornar ao site institucional</span>
            </AppLink>
          </div>
        </div>
      </div>
    </div>
  );
}
