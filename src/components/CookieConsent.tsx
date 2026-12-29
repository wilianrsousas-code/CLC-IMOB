import { useEffect, useState } from 'react';
import { AppLink } from '../context/RouterContext';
import {
  getConsent,
  isAnalyticsConfigured,
  loadAnalytics,
  OPEN_COOKIE_PREFERENCES_EVENT,
  setConsent,
} from '../services/analytics';

/**
 * Aviso de cookies (LGPD). Só aparece quando o Google Analytics está configurado e o
 * visitante ainda não escolheu. O Analytics só carrega depois de "Aceitar".
 */
export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isAnalyticsConfigured) return;
    if (getConsent() === null) {
      setVisible(true);
    } else {
      loadAnalytics();
    }
    // O visitante pode mudar de ideia a qualquer momento pelo rodapé.
    const reopen = () => setVisible(true);
    window.addEventListener(OPEN_COOKIE_PREFERENCES_EVENT, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_PREFERENCES_EVENT, reopen);
  }, []);

  if (!visible) return null;

  const choose = (choice: 'aceito' | 'recusado') => {
    setConsent(choice);
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-2xl border border-[#E8DDCD] bg-[#FFFFFF] p-4 shadow-lg sm:inset-x-6 sm:p-5"
    >
      <p className="text-sm leading-relaxed text-[#3B2614]">
        Usamos cookies do Google Analytics para entender quais páginas e imóveis são mais
        vistos e melhorar o site. Nenhum dado de contato é enviado. Você pode mudar sua escolha
        depois em "Preferências de cookies", no rodapé. Saiba mais na{' '}
        <AppLink to="/privacidade" className="underline underline-offset-2 text-[#8F5A22]">
          Política de Privacidade
        </AppLink>
        .
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose('aceito')}
          className="min-h-[44px] bg-[#3B2614] px-5 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:bg-[#4A3626]"
        >
          Aceitar
        </button>
        <button
          type="button"
          onClick={() => choose('recusado')}
          className="min-h-[44px] border border-[#3B2614] px-5 text-xs font-medium uppercase tracking-[0.1em] text-[#3B2614] hover:bg-[#FCF5EE]"
        >
          Recusar
        </button>
      </div>
    </div>
  );
}
