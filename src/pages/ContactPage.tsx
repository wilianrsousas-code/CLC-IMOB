import React, { useState } from 'react';
import { Check, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { AppLink } from '../context/RouterContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { ALL_CITIES } from '../data/regions';
import { submitPublicLead } from '../services/firestoreService';

export function ContactPage() {
  const { openWhatsApp } = useWhatsApp();
  const { settings } = useSiteSettings();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Comprar imóvel');
  const [city, setCity] = useState('Caieiras');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [preparedMessage, setPreparedMessage] = useState<string | null>(null);
  const [sentDirect, setSentDirect] = useState(false);

  const buildMessage = () => {
    const lines = [
      'Olá, CLC Imobiliária! Segue minha mensagem de contato pelo site:',
      `• Nome: ${name.trim()}`,
      `• Telefone: ${phone.trim()}`,
    ];
    if (email.trim()) lines.push(`• E-mail: ${email.trim()}`);
    lines.push(`• Assunto: ${subject}`);
    lines.push(`• Cidade de interesse: ${city}`);
    lines.push(`• Mensagem: ${message.trim()}`);
    return lines.join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Informe seu nome.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Informe um telefone ou WhatsApp válido com DDD.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Informe um endereço de e-mail válido.');
      return;
    }
    if (message.trim().length < 8) {
      setError('Escreva uma breve mensagem para que possamos ajudar melhor.');
      return;
    }
    if (!consent) {
      setError('Confirme a ciência da Política de Privacidade para continuar.');
      return;
    }

    const composed = buildMessage();
    setSubmitting(true);
    try {
      await submitPublicLead({
        source: 'contact_page',
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        city,
        subject,
        message: message.trim(),
      });
      setSentDirect(true);
      setPreparedMessage(composed);
    } catch {
      setError(
        'Não foi possível registrar a mensagem automaticamente agora. Você pode encaminhá-la pelo WhatsApp abaixo.'
      );
      setPreparedMessage(composed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF6EF] pb-20">
      <section className="border-b border-[#E6DFD3] bg-[#FFFFFF] py-14 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
              Contato CLC Imobiliária
            </p>
            <h1 className="mt-2 font-serif text-3xl leading-tight font-medium text-[#222222] sm:text-5xl">
              Vamos conversar sobre o seu próximo passo
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#4A4844] sm:text-base">
              Seja para comprar, alugar, buscar um terreno, anunciar um imóvel ou conversar sobre
              parcerias comerciais na região, estamos prontos para ouvir você.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Formulário */}
          <div className="lg:col-span-7">
            <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-6 sm:p-9">
              {preparedMessage ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-3">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-[#A6822A]" />
                    <div>
                      <h2 className="font-serif text-3xl font-medium text-[#222222]">
                        {sentDirect
                          ? 'Mensagem enviada com sucesso'
                          : 'Mensagem pronta para encaminhamento'}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#4A4844]">
                        {sentDirect
                          ? 'Obrigado pelo contato! Retornaremos o mais breve possível.'
                          : 'Confira os dados abaixo e clique no botão para enviar conscientemente sua mensagem via WhatsApp para a CLC Imobiliária.'}
                      </p>
                    </div>
                  </div>

                  <div className="border border-[#E6DFD3] bg-[#FAF6EF] p-5 text-sm leading-relaxed text-[#222222] whitespace-pre-line">
                    {preparedMessage}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        openWhatsApp({
                          subject: `Contato — ${subject}`,
                          message: preparedMessage,
                        })
                      }
                      className="inline-flex min-h-[46px] items-center gap-2 bg-[#222222] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#3A3835]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#E5CCA0]" />
                      <span>Enviar pelo WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreparedMessage(null);
                        setSentDirect(false);
                      }}
                      className="inline-flex min-h-[46px] items-center border border-[#222222] px-5 py-3 text-xs font-medium uppercase tracking-[0.1em] text-[#222222] hover:bg-[#FAF6EF]"
                    >
                      Alterar mensagem
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <h2 className="font-serif text-2xl font-medium text-[#222222]">
                    Envie uma mensagem
                  </h2>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-name" className="block text-xs font-medium text-[#222222]">
                        Nome *
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Seu nome completo"
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-phone" className="block text-xs font-medium text-[#222222]">
                        Telefone / WhatsApp *
                      </label>
                      <input
                        id="c-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(11) 90000-0000"
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="c-email" className="block text-xs font-medium text-[#222222]">
                        E-mail (opcional)
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seuemail@exemplo.com"
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-subject" className="block text-xs font-medium text-[#222222]">
                        Assunto
                      </label>
                      <select
                        id="c-subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      >
                        <option value="Comprar imóvel">Comprar imóvel</option>
                        <option value="Alugar imóvel">Alugar imóvel</option>
                        <option value="Terrenos e loteamentos">Terrenos e loteamentos</option>
                        <option value="Lançamentos">Lançamentos</option>
                        <option value="Anunciar imóvel">Anunciar imóvel</option>
                        <option value="Parceria comercial">Parceria comercial / Construtora</option>
                        <option value="Outro assunto">Outro assunto</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="c-city" className="block text-xs font-medium text-[#222222]">
                        Região de interesse
                      </label>
                      <select
                        id="c-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      >
                        {ALL_CITIES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                        <option value="Bacia do Juqueri / Região">Bacia do Juqueri / Região</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="c-msg" className="block text-xs font-medium text-[#222222]">
                        Mensagem *
                      </label>
                      <textarea
                        id="c-msg"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Conte brevemente o que você procura ou como podemos ajudar..."
                        className="mt-1.5 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 py-2.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      />
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#4A4844]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#C9A03B]"
                    />
                    <span>
                      Estou ciente da{' '}
                      <AppLink to="/privacidade" className="underline text-[#222222]">
                        Política de Privacidade
                      </AppLink>{' '}
                      e autorizo o retorno da CLC Imobiliária.
                    </span>
                  </label>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#8B2E2E]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] items-center justify-center bg-[#222222] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] transition-colors hover:bg-[#3A3835] disabled:opacity-60"
                  >
                    {submitting ? 'Registrando contato...' : 'Enviar mensagem'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Canais diretos e cobertura regional */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-7">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#A6822A]">
                Canal direto
              </p>
              <h2 className="mt-2 font-serif text-2xl font-medium text-[#222222]">
                Atendimento via WhatsApp
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4A4844]">
                Prefere conversar diretamente? Inicie o atendimento pelo WhatsApp para tirar
                dúvidas, agendar visitas ou receber sugestões sob medida.
              </p>
              <button
                type="button"
                onClick={() =>
                  openWhatsApp({
                    subject: 'Atendimento CLC Imobiliária',
                    message:
                      'Olá, equipe CLC Imobiliária! Gostaria de iniciar um atendimento pelo WhatsApp.',
                  })
                }
                className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#C9A03B] px-5 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#222222] transition-colors hover:bg-[#B89030]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Abrir atendimento WhatsApp</span>
              </button>
            </div>

            <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-7 space-y-4">
              <h2 className="font-serif text-2xl font-medium text-[#222222]">
                Informações comerciais e atuação
              </h2>

              <ul className="space-y-3 text-sm text-[#4A4844]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A03B]" />
                  <span>
                    Atuação em Franco da Rocha, Caieiras, Francisco Morato, Jundiaí e região da
                    Bacia do Juqueri — SP.
                  </span>
                </li>

                {settings.phoneDisplay && (
                  <li className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A03B]" />
                    <span>{settings.phoneDisplay}</span>
                  </li>
                )}

                {settings.contactEmail && (
                  <li className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A03B]" />
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="underline decoration-[#C9A03B] underline-offset-4 text-[#222222]"
                    >
                      {settings.contactEmail}
                    </a>
                  </li>
                )}

                {settings.officeAddress && (
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A03B]" />
                    <span>{settings.officeAddress}</span>
                  </li>
                )}

                {settings.officeHours && (
                  <li className="flex items-start gap-2.5">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A03B]" />
                    <span>{settings.officeHours}</span>
                  </li>
                )}
              </ul>

              {!settings.phoneDisplay && !settings.contactEmail && !settings.officeAddress && (
                <p className="border-t border-[#F2ECE1] pt-3 text-xs leading-relaxed text-[#6E675F]">
                  Telefone comercial, e-mail institucional, endereço de atendimento e registro
                  CRECI são exibidos automaticamente assim que preenchidos no Painel
                  Administrativo.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
