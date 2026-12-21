import React, { useState } from 'react';
import { Check, MessageCircle, ShieldCheck } from 'lucide-react';
import { AppLink } from '../context/RouterContext';
import { useWhatsApp } from '../context/WhatsAppContext';
import { ALL_CITIES } from '../data/regions';
import { submitPublicLead } from '../services/firestoreService';

export function AdvertisePropertyPage() {
  const { openWhatsApp } = useWhatsApp();

  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Caieiras');
  const [customCity, setCustomCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [propertyType, setPropertyType] = useState('Casa');
  const [interest, setInterest] = useState<'Venda' | 'Locação' | 'Venda e Locação'>('Venda');
  const [expectedPrice, setExpectedPrice] = useState('');
  const [description, setDescription] = useState('');
  const [consent, setConsent] = useState(false);

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [preparedSummary, setPreparedSummary] = useState<string | null>(null);
  const [sentViaEndpoint, setSentViaEndpoint] = useState(false);

  const resolvedCity = city === 'Outra' ? customCity.trim() : city;

  const buildSummaryMessage = () => {
    const lines = [
      'Olá, CLC Imobiliária! Gostaria de anunciar meu imóvel com vocês:',
      `• Proprietário(a): ${ownerName.trim()}`,
      `• Telefone: ${phone.trim()}`,
    ];
    if (email.trim()) lines.push(`• E-mail: ${email.trim()}`);
    lines.push(`• Localização: ${neighborhood.trim()}, ${resolvedCity}`);
    lines.push(`• Tipo de imóvel: ${propertyType}`);
    lines.push(`• Interesse: ${interest}`);
    if (expectedPrice.trim()) lines.push(`• Valor pretendido: ${expectedPrice.trim()}`);
    if (description.trim()) lines.push(`• Descrição: ${description.trim()}`);
    return lines.join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (ownerName.trim().length < 2) {
      setError('Informe seu nome completo.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Informe um telefone ou WhatsApp válido com DDD.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('O e-mail informado não parece válido.');
      return;
    }
    if (!resolvedCity) {
      setError('Informe a cidade do imóvel.');
      return;
    }
    if (neighborhood.trim().length < 2) {
      setError('Informe o bairro onde o imóvel está localizado.');
      return;
    }
    if (!consent) {
      setError('Para prosseguir, confirme a ciência da Política de Privacidade.');
      return;
    }

    const summary = buildSummaryMessage();
    setSubmitting(true);
    try {
      await submitPublicLead({
        source: 'advertise_property',
        name: ownerName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        city: resolvedCity,
        neighborhood: neighborhood.trim(),
        subject: `Anunciar ${propertyType} (${interest})`,
        message: [
          expectedPrice.trim() ? `Valor pretendido: ${expectedPrice.trim()}` : '',
          description.trim(),
        ]
          .filter(Boolean)
          .join(' — '),
      });
      setSentViaEndpoint(true);
      setPreparedSummary(summary);
    } catch {
      setError(
        'Não foi possível salvar automaticamente agora. Você pode encaminhar os dados diretamente pelo WhatsApp abaixo.'
      );
      setPreparedSummary(summary);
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
              Para proprietários
            </p>
            <h1 className="mt-2 font-serif text-3xl leading-tight font-medium text-[#222222] sm:text-5xl">
              Seu imóvel merece encontrar as pessoas certas.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#4A4844] sm:text-base">
              Disponibilize sua casa, apartamento, terreno ou imóvel comercial para venda ou locação
              com o atendimento responsável e personalizado da CLC Imobiliária.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Formulário principal */}
          <div className="lg:col-span-8">
            <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-6 sm:p-10">
              {preparedSummary ? (
                <div className="space-y-6">
                  <div className="flex items-start gap-3">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-[#A6822A]" />
                    <div>
                      <h2 className="font-serif text-3xl font-medium text-[#222222]">
                        {sentViaEndpoint
                          ? 'Cadastro recebido com sucesso'
                          : 'Resumo do seu imóvel pronto para envio'}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#4A4844]">
                        {sentViaEndpoint
                          ? 'Recebemos as informações do seu imóvel e nossa equipe entrará em contato para os próximos passos.'
                          : 'O envio automático por servidor depende de integração configurada em produção. Como alternativa segura e imediata, revise o resumo abaixo e escolha encaminhar pelo WhatsApp da CLC Imobiliária.'}
                      </p>
                    </div>
                  </div>

                  <div className="border border-[#E6DFD3] bg-[#FAF6EF] p-5 text-sm leading-relaxed text-[#222222] whitespace-pre-line">
                    {preparedSummary}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        openWhatsApp({
                          subject: 'Anunciar imóvel — CLC Imobiliária',
                          message: preparedSummary,
                        })
                      }
                      className="inline-flex min-h-[46px] items-center gap-2 bg-[#222222] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:bg-[#3A3835]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#E5CCA0]" />
                      <span>Encaminhar dados pelo WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreparedSummary(null);
                        setSentViaEndpoint(false);
                      }}
                      className="inline-flex min-h-[46px] items-center border border-[#222222] px-5 py-3 text-xs font-medium uppercase tracking-[0.1em] text-[#222222] transition-colors hover:bg-[#FAF6EF]"
                    >
                      Editar informações
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div>
                    <h2 className="font-serif text-2xl font-medium text-[#222222]">
                      Dados do proprietário e do imóvel
                    </h2>
                    <p className="mt-1 text-xs text-[#6E675F]">
                      Preencha os campos abaixo. Nenhum dado é publicado automaticamente sem revisão
                      e confirmação prévia com você.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="adv-name" className="block text-xs font-medium text-[#222222]">
                        Nome completo *
                      </label>
                      <input
                        id="adv-name"
                        type="text"
                        required
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="Seu nome"
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div>
                      <label htmlFor="adv-phone" className="block text-xs font-medium text-[#222222]">
                        Telefone / WhatsApp *
                      </label>
                      <input
                        id="adv-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(11) 90000-0000"
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="adv-email" className="block text-xs font-medium text-[#222222]">
                        E-mail (opcional)
                      </label>
                      <input
                        id="adv-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seuemail@exemplo.com"
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div>
                      <label htmlFor="adv-city" className="block text-xs font-medium text-[#222222]">
                        Cidade *
                      </label>
                      <select
                        id="adv-city"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      >
                        {ALL_CITIES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                        <option value="Outra">Outro município próximo</option>
                      </select>
                    </div>

                    {city === 'Outra' ? (
                      <div>
                        <label htmlFor="adv-custom-city" className="block text-xs font-medium text-[#222222]">
                          Informe a cidade *
                        </label>
                        <input
                          id="adv-custom-city"
                          type="text"
                          required
                          value={customCity}
                          onChange={(e) => setCustomCity(e.target.value)}
                          placeholder="Nome do município"
                          className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                        />
                      </div>
                    ) : (
                      <div>
                        <label htmlFor="adv-neighborhood" className="block text-xs font-medium text-[#222222]">
                          Bairro *
                        </label>
                        <input
                          id="adv-neighborhood"
                          type="text"
                          required
                          value={neighborhood}
                          onChange={(e) => setNeighborhood(e.target.value)}
                          placeholder="Ex.: Nova Caieiras, Centro..."
                          className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                        />
                      </div>
                    )}

                    {city === 'Outra' && (
                      <div className="sm:col-span-2">
                        <label htmlFor="adv-neighborhood-alt" className="block text-xs font-medium text-[#222222]">
                          Bairro *
                        </label>
                        <input
                          id="adv-neighborhood-alt"
                          type="text"
                          required
                          value={neighborhood}
                          onChange={(e) => setNeighborhood(e.target.value)}
                          placeholder="Nome do bairro"
                          className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                        />
                      </div>
                    )}

                    <div>
                      <label htmlFor="adv-type" className="block text-xs font-medium text-[#222222]">
                        Tipo de imóvel *
                      </label>
                      <select
                        id="adv-type"
                        value={propertyType}
                        onChange={(e) => setPropertyType(e.target.value)}
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      >
                        <option value="Casa">Casa</option>
                        <option value="Apartamento">Apartamento</option>
                        <option value="Terreno">Terreno</option>
                        <option value="Imóvel Comercial">Imóvel Comercial</option>
                        <option value="Chácara / Área">Chácara ou área</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="adv-interest" className="block text-xs font-medium text-[#222222]">
                        Interesse *
                      </label>
                      <select
                        id="adv-interest"
                        value={interest}
                        onChange={(e) =>
                          setInterest(e.target.value as 'Venda' | 'Locação' | 'Venda e Locação')
                        }
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      >
                        <option value="Venda">Venda</option>
                        <option value="Locação">Locação</option>
                        <option value="Venda e Locação">Venda e Locação</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="adv-price" className="block text-xs font-medium text-[#222222]">
                        Valor pretendido (opcional)
                      </label>
                      <input
                        id="adv-price"
                        type="text"
                        value={expectedPrice}
                        onChange={(e) => setExpectedPrice(e.target.value)}
                        placeholder="Ex.: R$ 550.000 ou R$ 2.500/mês"
                        className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="adv-desc" className="block text-xs font-medium text-[#222222]">
                        Descrição complementar
                      </label>
                      <textarea
                        id="adv-desc"
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Metragem aproximada, número de dormitórios, vagas, estado de conservação ou diferenciais do imóvel..."
                        className="mt-1.5 w-full border border-[#E6DFD3] bg-[#FAF6EF]/40 px-3.5 py-2.5 text-sm text-[#222222] focus:border-[#C9A03B] focus:bg-[#FFFFFF]"
                      />
                    </div>
                  </div>

                  <label className="flex items-start gap-3 border-t border-[#F2ECE1] pt-5 text-xs leading-relaxed text-[#4A4844]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#C9A03B]"
                    />
                    <span>
                      Declaro estar ciente da{' '}
                      <AppLink to="/privacidade" className="underline text-[#222222]">
                        Política de Privacidade
                      </AppLink>{' '}
                      e consinto com o uso destes dados exclusivamente para contato e avaliação da
                      divulgação do imóvel pela CLC Imobiliária.
                    </span>
                  </label>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#8B2E2E]">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[48px] items-center justify-center bg-[#222222] px-7 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF] transition-colors hover:bg-[#3A3835] disabled:opacity-60"
                    >
                      {submitting ? 'Enviando informações...' : 'Enviar informações do imóvel'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Coluna lateral informativa */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="border border-[#E6DFD3] bg-[#FFFFFF] p-7">
              <ShieldCheck className="h-6 w-6 text-[#C9A03B]" strokeWidth={1.5} />
              <h2 className="mt-3 font-serif text-2xl font-medium text-[#222222]">
                Como funciona o atendimento ao proprietário
              </h2>
              <ol className="mt-5 space-y-4 text-sm leading-relaxed text-[#4A4844]">
                <li className="border-t border-[#F2ECE1] pt-3">
                  <span className="font-serif text-base font-semibold text-[#A6822A]">01.</span>{' '}
                  Você compartilha as informações iniciais do imóvel e seu objetivo de venda ou
                  locação.
                </li>
                <li className="border-t border-[#F2ECE1] pt-3">
                  <span className="font-serif text-base font-semibold text-[#A6822A]">02.</span>{' '}
                  A equipe CLC entra em contato para alinhar documentação, apresentação fotográfica
                  e divulgação autorizada.
                </li>
                <li className="border-t border-[#F2ECE1] pt-3">
                  <span className="font-serif text-base font-semibold text-[#A6822A]">03.</span>{' '}
                  Conduzimos o atendimento aos interessados e o agendamento de visitas com
                  transparência e respeito ao seu patrimônio.
                </li>
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
