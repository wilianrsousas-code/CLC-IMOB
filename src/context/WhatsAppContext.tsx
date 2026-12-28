import React, { createContext, useCallback, useContext, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import { useRouter } from './RouterContext';
import { useSiteSettings } from './SiteSettingsContext';

interface WhatsAppRequest {
  subject: string;
  message: string;
  referenceCode?: string;
}

interface WhatsAppContextValue {
  openWhatsApp: (request: WhatsAppRequest) => void;
}

const WhatsAppContext = createContext<WhatsAppContextValue | null>(null);

type AnalyticsWindow = Window & {
  dataLayer?: Record<string, unknown>[];
  gtag?: (...args: unknown[]) => void;
};

/** Registra o clique no WhatsApp no Google Analytics / Tag Manager, quando estiverem instalados. */
function trackWhatsAppClick(origem: string) {
  const w = window as AnalyticsWindow;
  try {
    if (typeof w.gtag === 'function') {
      w.gtag('event', 'clique_whatsapp', { origem });
    } else if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push({ event: 'clique_whatsapp', origem });
    }
  } catch {
    // Medição nunca pode impedir o atendimento.
  }
}

export function WhatsAppProvider({ children }: { children: React.ReactNode }) {
  const [activeRequest, setActiveRequest] = useState<WhatsAppRequest | null>(null);
  const [copied, setCopied] = useState(false);
  const { navigate } = useRouter();
  const { settings, buildWhatsAppLink } = useSiteSettings();

  const openWhatsApp = useCallback(
    (request: WhatsAppRequest) => {
      const url = buildWhatsAppLink(request.message);
      trackWhatsAppClick(request.subject);
      if (url) {
        // Número configurado: abre a conversa direto, sem janela intermediária.
        const opened = window.open(url, '_blank');
        if (opened) {
          opened.opener = null;
          return;
        }
      }
      // Sem número configurado (ou bloqueio de pop-up): mostra a mensagem pronta para copiar.
      setCopied(false);
      setActiveRequest(request);
    },
    [buildWhatsAppLink]
  );

  const closeModal = useCallback(() => {
    setActiveRequest(null);
    setCopied(false);
  }, []);

  const handleCopy = async () => {
    if (!activeRequest) return;
    try {
      await navigator.clipboard.writeText(activeRequest.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const directUrl = activeRequest ? buildWhatsAppLink(activeRequest.message) : null;

  return (
    <WhatsAppContext.Provider value={{ openWhatsApp }}>
      {children}

      {settings.whatsappNumber && (
        <button
          type="button"
          onClick={() =>
            openWhatsApp({
              subject: 'Botão flutuante',
              message:
                'Olá, equipe Novo Solo! Vim pelo site e gostaria de atendimento.',
            })
          }
          aria-label="Falar com a Novo Solo no WhatsApp"
          className="fixed right-4 bottom-20 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#3B2614] text-[#EBC79A] shadow-lg transition-colors hover:bg-[#4A3626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C3853A] sm:right-6"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}

      {activeRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2614]/60 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-modal-title"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg border border-[#E8DDCD] bg-[#FFFFFF] p-6 sm:p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E8DDCD] pb-4">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8F5A22]">
                  Atendimento Novo Solo
                </p>
                <h2
                  id="whatsapp-modal-title"
                  className="mt-1 font-serif text-2xl font-medium text-[#3B2614]"
                >
                  {activeRequest.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Fechar janela de atendimento"
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#E8DDCD] text-[#5A4A3C] transition-colors hover:border-[#3B2614] hover:text-[#3B2614]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs text-[#5A4A3C]">
                  <span>Mensagem preparada para envio</span>
                  {activeRequest.referenceCode && (
                    <span className="font-medium text-[#3B2614] tabular-nums">
                      Ref. {activeRequest.referenceCode}
                    </span>
                  )}
                </div>
                <div className="mt-2 border border-[#E8DDCD] bg-[#FCF5EE] p-4 text-sm leading-relaxed text-[#3B2614] whitespace-pre-line">
                  {activeRequest.message}
                </div>
              </div>

              {directUrl ? (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <a
                    href={directUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 bg-[#3B2614] px-5 py-3 text-xs font-medium tracking-[0.1em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626] whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 text-[#EBC79A]" />
                    Abrir no WhatsApp
                    <ExternalLink className="h-3.5 w-3.5 opacity-75" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center justify-center gap-2 border border-[#3B2614] px-4 py-3 text-xs font-medium tracking-[0.08em] uppercase text-[#3B2614] transition-colors hover:bg-[#FCF5EE] whitespace-nowrap"
                  >
                    {copied ? <Check className="h-4 w-4 text-[#8F5A22]" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copiada' : 'Copiar texto'}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs leading-relaxed text-[#5A4A3C]">
                    O número oficial de WhatsApp da Novo Solo ainda não foi configurado.
                    Assim que cadastrado no Painel Administrativo (aba Configurações &amp; Marca),
                    este botão abrirá a conversa diretamente com a mensagem pronta.
                  </p>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex flex-1 items-center justify-center gap-2 bg-[#3B2614] px-5 py-3 text-xs font-medium tracking-[0.1em] uppercase text-[#FFFFFF] transition-colors hover:bg-[#4A3626] whitespace-nowrap"
                    >
                      {copied ? <Check className="h-4 w-4 text-[#EBC79A]" /> : <Copy className="h-4 w-4 text-[#EBC79A]" />}
                      {copied ? 'Mensagem copiada' : 'Copiar mensagem'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeModal();
                        navigate('/contato');
                      }}
                      className="inline-flex items-center justify-center gap-2 border border-[#3B2614] px-5 py-3 text-xs font-medium tracking-[0.08em] uppercase text-[#3B2614] transition-colors hover:bg-[#FCF5EE] whitespace-nowrap"
                    >
                      Ir para Contato
                    </button>
                  </div>
                </div>
              )}

              {settings.contactEmail && (
                <p className="pt-1 text-xs text-[#5A4A3C]">
                  Você também pode falar por e-mail:{' '}
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="underline decoration-[#C3853A] underline-offset-4 text-[#3B2614]"
                  >
                    {settings.contactEmail}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </WhatsAppContext.Provider>
  );
}

export function useWhatsApp() {
  const ctx = useContext(WhatsAppContext);
  if (!ctx) {
    throw new Error('useWhatsApp must be used inside WhatsAppProvider');
  }
  return ctx;
}
