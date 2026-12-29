/**
 * Identificação legal da Novo Solo (controladora dos dados, LGPD art. 5º, VI).
 *
 * PREENCHER COM OS DADOS OFICIAIS. Nada aqui pode ser inventado.
 * Duas formas de preencher (vale a primeira que tiver valor):
 *   1. Variáveis no Netlify (Site configuration > Environment variables), ex.: VITE_CNPJ
 *   2. Os textos entre aspas abaixo, editando este arquivo.
 * Campo vazio = a informação não aparece no rodapé e a política avisa que será publicada.
 */

const readEnv = (key: string): string => {
  const value = (import.meta.env as Record<string, string | undefined>)[key];
  return typeof value === 'string' ? value.trim() : '';
};

export const legalInfo = {
  /** Razão social da empresa, como no cartão CNPJ. */
  companyName: readEnv('VITE_RAZAO_SOCIAL') || '',
  /** CNPJ no formato 00.000.000/0000-00. */
  cnpj: readEnv('VITE_CNPJ') || '',
  /** Número do CRECI da pessoa jurídica (CRECI-J), ex.: "12345-J". */
  creciJuridico: readEnv('VITE_CRECI_JURIDICO') || '',
  /** Endereço da sede, como no cartão CNPJ. */
  address: readEnv('VITE_ENDERECO_SEDE') || '',
  /** Nome de quem atende pedidos sobre dados pessoais (encarregado). */
  dataOfficerName: readEnv('VITE_ENCARREGADO_NOME') || '',
  /** E-mail para pedidos sobre dados pessoais. */
  dataOfficerEmail: readEnv('VITE_ENCARREGADO_EMAIL') || '',
  /**
   * Prazo de guarda das conversas recebidas pelo WhatsApp. Exemplo de texto:
   * "até 24 meses após o último contato". Definir com a Caroline e o advogado.
   */
  leadRetention: readEnv('VITE_PRAZO_GUARDA_CONTATOS') || '',
  /** Data da última revisão da Política de Privacidade (mostrada na página). */
  policyUpdatedAt: '29 de dezembro de 2026',
};

export const hasCompanyIdentity = Boolean(legalInfo.companyName || legalInfo.cnpj);
