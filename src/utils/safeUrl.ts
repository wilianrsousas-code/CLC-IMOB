/**
 * Validação de links vindos do painel (Firestore) ou de variáveis de ambiente.
 * Impede que um link do tipo "javascript:" ou "//outro-site" vire um href clicável.
 */

/** Devolve a URL só se for http(s) válida; caso contrário, string vazia. */
export function safeExternalUrl(raw: string | null | undefined): string {
  const value = (raw ?? '').trim();
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : '';
  } catch {
    return '';
  }
}

/** Devolve o caminho só se for interno ("/algo"), nunca "//dominio" nem "/\\dominio". */
export function safeInternalPath(raw: string | null | undefined, fallback = '/'): string {
  const value = (raw ?? '').trim();
  if (value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\')) {
    return value;
  }
  return fallback;
}

/** decodeURIComponent que não derruba a página com endereços malformados (ex.: "%E0"). */
export function safeDecode(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
