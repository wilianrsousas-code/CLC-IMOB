/**
 * Endereço público do site e descrições de cada página para o Google.
 * Quando o domínio próprio entrar, troque SITE_URL aqui e em public/sitemap.xml,
 * public/robots.txt e index.html (og:image e dados estruturados).
 */
export const SITE_URL = 'https://novosolo.netlify.app';

export const DEFAULT_DESCRIPTION =
  'Novo Solo: compra, venda e locação de casas, apartamentos, terrenos e imóveis comerciais em Franco da Rocha, Caieiras, Francisco Morato, Jundiaí e região.';

export const PAGE_DESCRIPTIONS: Record<string, string> = {
  '/': DEFAULT_DESCRIPTION,
  '/comprar':
    'Casas, apartamentos e imóveis comerciais à venda em Franco da Rocha, Caieiras, Francisco Morato e Jundiaí, com busca por cidade, bairro, tipo e valor.',
  '/alugar':
    'Imóveis para alugar em Franco da Rocha, Caieiras, Francisco Morato e Jundiaí: casas, apartamentos e espaços comerciais.',
  '/terrenos':
    'Terrenos e loteamentos residenciais e comerciais na região da Bacia do Juqueri e em Jundiaí, com metragem, frente e uso.',
  '/imoveis':
    'Catálogo completo de imóveis da Novo Solo, com filtros por finalidade, cidade, bairro, tipo, área e valor.',
  '/lancamentos':
    'Lançamentos e empreendimentos na região de Franco da Rocha, Caieiras, Francisco Morato e Jundiaí.',
  '/minha-casa-minha-vida':
    'Guia do Minha Casa, Minha Vida com faixas de renda, simulador educativo de parcela, Price x SAC e checklist de documentos.',
  '/favoritos': 'Imóveis salvos nos favoritos e comparação lado a lado.',
  '/anuncie':
    'Quer vender ou alugar seu imóvel? Envie as informações iniciais para a Novo Solo e receba o retorno da equipe.',
  '/sobre': 'Conheça a Novo Solo, imobiliária que atua em Franco da Rocha, Caieiras, Francisco Morato, Jundiaí e região.',
  '/contato': 'Fale com a Novo Solo pelo WhatsApp ou pelo formulário de contato.',
  '/privacidade': 'Política de Privacidade da Novo Solo.',
  '/termos': 'Termos de Uso do site da Novo Solo.',
};

/** Rotas que não devem aparecer no Google. */
export const NOINDEX_PATHS = ['/admin', '/acesso-restrito'];

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/** Atualiza descrição, endereço canônico e dados de compartilhamento da página aberta. */
export function applyPageMeta(
  pathname: string,
  title: string,
  description?: string,
  notFound = false
) {
  const desc = description ?? PAGE_DESCRIPTIONS[pathname] ?? DEFAULT_DESCRIPTION;
  const url = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
  upsertMeta('name', 'description', desc);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', desc);
  upsertMeta('property', 'og:url', url);
  upsertCanonical(url);
  upsertMeta(
    'name',
    'robots',
    NOINDEX_PATHS.includes(pathname)
      ? 'noindex, nofollow'
      : notFound
        ? 'noindex, follow'
        : 'index, follow'
  );
}
