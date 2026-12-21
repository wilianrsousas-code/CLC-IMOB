import { PartnerDevelopment } from '../types/property';
import { MEDIA_ASSETS } from './demoProperties';

/**
 * MODELOS DEMONSTRATIVOS DE EMPREENDIMENTOS (FICTÍCIOS)
 * Estrutura preparada para receber lançamentos de construtoras parceiras
 * (como futuras parcerias comerciais com construtoras regionais e nacionais),
 * sem declarar vínculos oficiais nem usar marcas de terceiros sem autorização.
 */
export const DEMO_DEVELOPMENTS: PartnerDevelopment[] = [
  {
    id: 'dev-demo-01',
    slug: 'residencial-horizonte-juqueri-modelo',
    referenceCode: 'LANC-01',
    developerName: 'Construtora Parceira (Modelo Demonstrativo)',
    projectName: 'Residencial Horizonte do Juqueri',
    city: 'Caieiras',
    neighborhood: 'Serpa',
    locationNote: 'Região de Serpa, Caieiras — SP, com vista para áreas verdes e acesso às principais vias.',
    stage: 'Lançamento',
    startingPrice: 349000,
    typologySummary: '2 e 3 dormitórios com varanda',
    areaRange: '56 m² a 78 m²',
    summary:
      'Empreendimento modelo estruturado para demonstrar a apresentação de perspectivas, plantas, estágio de obra e atendimento de lançamentos na CLC.',
    description:
      'Projeto concebido em torre de gabarito harmonioso e paisagismo integrado. Este registro demonstra como a plataforma CLC Imobiliária apresenta empreendimentos de construtoras parceiras com clareza técnica, plantas comparáveis e canal direto para receber material oficial e agendar visita ao decorado.',
    features: [
      'Alameda arborizada e praça de convivência',
      'Apartamentos com iluminação natural e varanda',
      'Espaço coworking e salão de festas contemporâneo',
      'Bicicletário e infraestrutura de acesso organizado',
      'Vagas de garagem demarcadas',
    ],
    confirmedCommercialInfo: [
      'Registro ilustrativo criado para validação da arquitetura da plataforma.',
      'Valores, memorial descritivo, prazos e tabela oficial são publicados exclusivamente após confirmação da incorporadora parceira.',
    ],
    images: [
      {
        url: MEDIA_ASSETS.lancamentoEmpreendimento,
        alt: 'Perspectiva externa de empreendimento residencial contemporâneo cercado por jardins',
        caption: 'Perspectiva da fachada e área verde (imagem ilustrativa)',
      },
      {
        url: MEDIA_ASSETS.apartamentoEditorial,
        alt: 'Sala de estar decorada com janelas amplas e iluminação natural',
        caption: 'Referência de living integrado (imagem ilustrativa)',
      },
    ],
    floorPlans: [
      {
        id: 'fp-56',
        title: 'Planta Tipo A — 2 Dormitórios',
        areaSqm: 56,
        bedrooms: 2,
        bathrooms: 1,
        parkingSpaces: 1,
        highlights: ['Varanda conectada à sala', 'Cozinha integrada', 'Área de serviço ventilada'],
        layoutType: 'compact',
      },
      {
        id: 'fp-72',
        title: 'Planta Tipo B — 2 Dormitórios com Suíte',
        areaSqm: 72,
        bedrooms: 2,
        suites: 1,
        bathrooms: 2,
        parkingSpaces: 1,
        highlights: ['Suíte ampla', 'Varanda gourmet', 'Espaço para estação de trabalho'],
        layoutType: 'family',
      },
      {
        id: 'fp-78',
        title: 'Planta Tipo C — 3 Dormitórios com Suíte',
        areaSqm: 78,
        bedrooms: 3,
        suites: 1,
        bathrooms: 2,
        parkingSpaces: 2,
        highlights: ['Living para dois ambientes', 'Circulação íntima preservada', '2 vagas de garagem'],
        layoutType: 'garden',
      },
    ],
    isDemo: true,
  },
  {
    id: 'dev-demo-02',
    slug: 'jardim-das-colinas-residencial-modelo',
    referenceCode: 'LANC-02',
    developerName: 'Incorporadora Parceira (Modelo Demonstrativo)',
    projectName: 'Jardim das Colinas Residencial',
    city: 'Franco da Rocha',
    neighborhood: 'Centro / Expansão Sul',
    locationNote: 'Região com fácil deslocamento ao centro de Franco da Rocha e serviços urbanos.',
    stage: 'Breve lançamento',
    startingPrice: null,
    typologySummary: 'Apartamentos de 2 dormitórios e opções garden',
    areaRange: '48 m² a 68 m²',
    summary:
      'Modelo de cadastro para breve lançamento com lista de interesse antecipada e apresentação de plantas.',
    description:
      'Estrutura editorial pronta para campanhas de pré-lançamento de construtoras parceiras na Bacia do Juqueri. Permite captar interessados de forma transparente antes da abertura oficial de vendas, sem divulgar tabelas não confirmadas.',
    features: [
      'Opções de unidades térreas com quintal privativo (garden)',
      'Condomínio com portaria e áreas comuns funcionais',
      'Localização planejada para mobilidade cotidiana',
      'Cadastro antecipado para receber condições oficiais no lançamento',
    ],
    confirmedCommercialInfo: [
      'Empreendimento demonstrativo para estruturação de futuras parcerias comerciais.',
      'Valores sob consulta até liberação oficial da incorporadora responsável.',
    ],
    images: [
      {
        url: MEDIA_ASSETS.apartamentoEditorial,
        alt: 'Interior luminoso de apartamento contemporâneo',
        caption: 'Referência de interiores (imagem ilustrativa)',
      },
      {
        url: MEDIA_ASSETS.lancamentoEmpreendimento,
        alt: 'Fachada moderna de condomínio residencial',
        caption: 'Referência de implantação e fachada (imagem ilustrativa)',
      },
    ],
    floorPlans: [
      {
        id: 'fp-48',
        title: 'Planta Essencial — 2 Dormitórios',
        areaSqm: 48,
        bedrooms: 2,
        bathrooms: 1,
        parkingSpaces: 1,
        highlights: ['Aproveitamento inteligente dos ambientes', 'Iluminação natural direta', 'Cozinha prática'],
        layoutType: 'compact',
      },
      {
        id: 'fp-68',
        title: 'Planta Garden — 2 Dormitórios + Quintal',
        areaSqm: 68,
        bedrooms: 2,
        suites: 1,
        bathrooms: 2,
        parkingSpaces: 1,
        highlights: ['Terraço descoberto privativo', 'Integração com sala', 'Ideal para famílias e pets'],
        layoutType: 'garden',
      },
    ],
    isDemo: true,
  },
];
