import { PublicLeadInput } from '../types/admin';

/**
 * Aviso de novo contato por e-mail (Netlify Forms).
 *
 * O contato continua sendo gravado primeiro no Firestore (painel /admin), que é a fonte
 * oficial. Depois disso, uma cópia é enviada ao Netlify Forms, que manda um e-mail para
 * os endereços cadastrados em: Netlify > site > Project configuration > Notifications >
 * Emails and webhooks > Form submission notifications (formulário "novo-contato").
 *
 * - O formulário "novo-contato" precisa existir em index.html para o Netlify detectá-lo.
 * - Se o envio da cópia falhar (fora do Netlify, sem rede etc.), nada muda para o visitante:
 *   o contato já está salvo no painel.
 */

export const LEAD_NOTIFICATION_FORM_NAME = 'novo-contato';

const SOURCE_LABELS: Record<PublicLeadInput['source'], string> = {
  property_detail: 'Página de imóvel',
  contact_page: 'Página de contato',
  advertise_property: 'Anuncie seu imóvel',
  development_interest: 'Interesse em lançamento',
};

export function buildLeadNotificationBody(input: PublicLeadInput): string {
  const fields: Record<string, string> = {
    'form-name': LEAD_NOTIFICATION_FORM_NAME,
    'bot-field': '',
    origem: SOURCE_LABELS[input.source] ?? input.source,
    nome: input.name.trim().slice(0, 120),
    telefone: input.phone.trim().slice(0, 40),
    email: input.email?.trim().slice(0, 160) ?? '',
    cidade: input.city?.trim().slice(0, 80) ?? '',
    bairro: input.neighborhood?.trim().slice(0, 80) ?? '',
    assunto: input.subject.trim().slice(0, 140),
    codigo_imovel: input.propertyCode?.trim().slice(0, 32) ?? '',
    mensagem: input.message?.trim().slice(0, 2000) ?? '',
  };
  return new URLSearchParams(fields).toString();
}

export async function notifyLeadByEmail(input: PublicLeadInput): Promise<void> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  try {
    await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: buildLeadNotificationBody(input),
      keepalive: true,
    });
  } catch {
    // Silencioso de propósito: o contato já foi salvo no painel.
  }
}
