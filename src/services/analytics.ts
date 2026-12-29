/**
 * Medição do site com Google Analytics 4 (GA4).
 *
 * - Só liga quando existe o ID de medição em VITE_GA_MEASUREMENT_ID (formato G-XXXXXXX),
 *   configurado no Netlify (Site configuration > Environment variables).
 * - Só carrega depois que o visitante aceita no aviso de cookies (LGPD). Quem recusa
 *   não é medido.
 * - Nenhum dado pessoal (nome, telefone, e-mail, mensagem) é enviado ao Google.
 *
 * Eventos enviados:
 *   page_view         cada página aberta (o site troca de página sem recarregar)
 *   view_item         página de um imóvel (código, título, tipo, finalidade, cidade, preço)
 *   generate_lead     formulário enviado (origem e código do imóvel, sem dados pessoais)
 *   clique_whatsapp   clique em qualquer botão de WhatsApp (parâmetro "origem")
 *   search            busca da página inicial (finalidade, cidade, bairro, tipo, faixa)
 *   add_to_wishlist   imóvel salvo nos favoritos
 */

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

const CONSENT_KEY = 'novosolo_consentimento_cookies';

export type ConsentChoice = 'aceito' | 'recusado';

export const GA_MEASUREMENT_ID: string = (() => {
  const raw = (import.meta.env as Record<string, string | undefined>).VITE_GA_MEASUREMENT_ID;
  const value = typeof raw === 'string' ? raw.trim() : '';
  return /^G-[A-Z0-9]{4,20}$/.test(value) ? value : '';
})();

export const isAnalyticsConfigured = GA_MEASUREMENT_ID.length > 0;

let loaded = false;

export function getConsent(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === 'aceito' || value === 'recusado' ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(choice: ConsentChoice): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Sem armazenamento local: a escolha vale só nesta visita.
  }
  if (choice === 'aceito') {
    (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
    loadAnalytics();
    trackPageView();
  } else {
    stopAnalytics();
  }
}

/** Evento que reabre o aviso de cookies (link "Preferências de cookies" no rodapé). */
export const OPEN_COOKIE_PREFERENCES_EVENT = 'novosolo:preferencias-cookies';

export function openCookiePreferences(): void {
  window.dispatchEvent(new Event(OPEN_COOKIE_PREFERENCES_EVENT));
}

/**
 * Revogação do consentimento (LGPD art. 8º, § 5º): para a medição na hora e apaga os
 * cookies do Google Analytics deste site.
 */
function stopAnalytics(): void {
  if (!GA_MEASUREMENT_ID) return;
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  loaded = false;
  try {
    const host = window.location.hostname;
    const domains = ['', host, `.${host}`, `.${host.split('.').slice(-2).join('.')}`];
    document.cookie.split(';').forEach((part) => {
      const name = part.split('=')[0]?.trim();
      if (!name || !name.startsWith('_ga')) return;
      domains.forEach((domain) => {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
      });
    });
  } catch {
    // Sem acesso a cookies: nada a apagar.
  }
}

/** Carrega o GA4 uma única vez, só com ID configurado e consentimento dado. */
export function loadAnalytics(): void {
  if (loaded || !isAnalyticsConfigured || typeof window === 'undefined') return;
  if (getConsent() !== 'aceito') return;
  loaded = true;
  if (document.querySelector('script[data-novosolo-ga]')) return;

  const w = window as AnalyticsWindow;
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag('js', new Date());
  // page_view é enviado manualmente a cada troca de página.
  w.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.dataset.novosoloGa = '1';
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export function track(eventName: string, params: Record<string, unknown> = {}): void {
  if (!loaded) return;
  try {
    (window as AnalyticsWindow).gtag?.('event', eventName, params);
  } catch {
    // Medição nunca pode atrapalhar o visitante.
  }
}

/** Formulário enviado pelo WhatsApp (só a origem e o código do imóvel; nada pessoal). */
export function trackLead(origem: string, codigoImovel?: string): void {
  track('generate_lead', { origem, codigo_imovel: codigoImovel || undefined });
}

export function trackPageView(): void {
  track('page_view', {
    page_location: window.location.href,
    page_path: window.location.pathname + window.location.search,
    page_title: document.title,
  });
}
