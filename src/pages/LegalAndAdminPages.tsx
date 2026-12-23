import { ArrowLeft, Lock } from 'lucide-react';
import { AppLink } from '../context/RouterContext';

export function PrivacyPolicyPage() {
  return (
    <div className="bg-[#FAF6EF] pb-20">
      <section className="border-b border-[#E6DFD3] bg-[#FFFFFF] py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
            Transparência e Proteção de Dados
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#222222]">
            Política de Privacidade
          </h1>
          <p className="mt-3 text-sm text-[#4A4844]">
            Diretrizes iniciais de privacidade e tratamento de dados da plataforma digital CLC
            Imobiliária.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
        <div className="space-y-6 border border-[#E6DFD3] bg-[#FFFFFF] p-7 text-sm leading-[1.8] text-[#4A4844] sm:p-10">
          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#222222]">
              1. Coleta e finalidade dos dados
            </h2>
            <p>
              As informações informadas voluntariamente nos formulários de contato, interesse em
              imóveis, agendamento de visitas ou cadastro de imóveis por proprietários (como nome,
              telefone, e-mail opcional e preferências imobiliárias) têm como finalidade exclusiva
              viabilizar o atendimento solicitado junto à CLC Imobiliária.
            </p>
            <p>
              Ao enviar um formulário, os dados ficam guardados no painel interno da CLC
              Imobiliária (Google Firebase) e uma cópia é enviada por e-mail à equipe de
              atendimento da CLC Imobiliária por meio da hospedagem do site (Netlify), apenas para
              que o contato seja respondido.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#222222]">
              2. Encaminhamento consciente e consentimento
            </h2>
            <p>
              Nenhum formulário realiza envio oculto de informações. Quando o visitante opta por
              encaminhar seus dados via WhatsApp ou por integração oficial configurada, o envio
              ocorre somente mediante ação expressa e consentimento prévio, em alinhamento com a
              Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#222222]">
              3. Direitos do titular e atualizações
            </h2>
            <p>
              O titular poderá solicitar a qualquer momento informações, correção ou exclusão de
              seus dados pelos canais oficiais de atendimento da CLC Imobiliária. Esta política
              poderá ser complementada com os dados completos de controladoria e encarregado (DPO)
              na entrada em operação comercial definitiva.
            </p>
          </section>

          <div className="pt-4">
            <AppLink
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#222222] underline underline-offset-4 hover:text-[#A6822A]"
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

export function TermsOfUsePage() {
  return (
    <div className="bg-[#FAF6EF] pb-20">
      <section className="border-b border-[#E6DFD3] bg-[#FFFFFF] py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
            Condições de Navegação
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#222222]">Termos de Uso</h1>
          <p className="mt-3 text-sm text-[#4A4844]">
            Orientações sobre o uso da plataforma digital da CLC Imobiliária.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
        <div className="space-y-6 border border-[#E6DFD3] bg-[#FFFFFF] p-7 text-sm leading-[1.8] text-[#4A4844] sm:p-10">
          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#222222]">
              1. Natureza informativa dos anúncios
            </h2>
            <p>
              As informações de imóveis, metragens, disponibilidades, valores e condições
              comerciais divulgadas na plataforma têm caráter informativo e estão sujeitas a
              confirmação e atualização sem aviso prévio junto à CLC Imobiliária e aos respectivos
              proprietários ou incorporadoras parceiras.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#222222]">
              2. Registros demonstrativos na etapa inicial
            </h2>
            <p>
              Enquanto a plataforma estiver em modo demonstrativo, todos os imóveis e
              empreendimentos marcados como demonstrativos são meramente ilustrativos, não
              constituindo oferta vinculante nem declaração de parceria oficial com construtoras ou
              proprietários específicos.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-medium text-[#222222]">
              3. Propriedade intelectual
            </h2>
            <p>
              A identidade visual, o logotipo da CLC Imobiliária e os textos institucionais
              pertencem à marca e não podem ser reproduzidos comercialmente sem autorização.
            </p>
          </section>

          <div className="pt-4">
            <AppLink
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#222222] underline underline-offset-4 hover:text-[#A6822A]"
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
    <div className="bg-[#FAF6EF] pb-20">
      <section className="border-b border-[#E6DFD3] bg-[#FFFFFF] py-12">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
            Arquitetura Técnica · Acesso Restrito
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#222222]">
            Painel Administrativo CLC
          </h1>
          <p className="mt-3 text-sm text-[#4A4844]">
            Estrutura preparada para gestão autenticada de imóveis, lançamentos e leads.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
        <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-7 sm:p-10 space-y-6">
          <div className="flex items-start gap-3">
            <Lock className="mt-1 h-5 w-5 shrink-0 text-[#C9A03B]" />
            <div>
              <h2 className="font-serif text-2xl font-medium text-[#222222]">
                Acesso desabilitado até ativação de autenticação segura
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4A4844]">
                Por segurança, esta primeira versão da plataforma não expõe um painel
                administrativo simulado no navegador. A camada de dados já está desacoplada por
                contratos TypeScript (<span className="font-medium text-[#222222]">PropertyRepository</span> e{' '}
                <span className="font-medium text-[#222222]">AdminPropertyWriteContract</span>)
                para receber autenticação real e persistência em nuvem na próxima etapa.
              </p>
            </div>
          </div>

          <div className="border-t border-[#F2ECE1] pt-6">
            <h3 className="font-serif text-xl font-medium text-[#222222]">
              Capacidades previstas para a etapa autenticada
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#4A4844]">
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#C9A03B]" aria-hidden="true" />
                <span>Autenticação de administradores e corretores com controle de permissões (Firebase Auth + Firestore Rules ou CRM).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#C9A03B]" aria-hidden="true" />
                <span>Cadastro, edição, publicação, pausa e remoção de imóveis, terrenos e empreendimentos parceiros.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#C9A03B]" aria-hidden="true" />
                <span>Upload seguro de fotografias, plantas e controle de leads recebidos pelo site.</span>
              </li>
            </ul>
          </div>

          <div className="pt-2">
            <AppLink
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 bg-[#222222] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#3A3835]"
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
