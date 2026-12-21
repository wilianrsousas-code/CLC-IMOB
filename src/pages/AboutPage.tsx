import { ArrowRight, MapPin } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { AppLink } from '../context/RouterContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { MEDIA_ASSETS } from '../data/demoProperties';
import { REGIONAL_CITIES } from '../data/regions';

const VALUES = [
  {
    number: '01',
    title: 'Confiança',
    description:
      'Transparência nas informações e acompanhamento claro em todas as fases da negociação.',
  },
  {
    number: '02',
    title: 'Respeito',
    description:
      'Atendimento humano que respeita o tempo, a história e os objetivos de cada pessoa.',
  },
  {
    number: '03',
    title: 'Profissionalismo',
    description:
      'Critério técnico, organização e responsabilidade comercial em compra, venda e locação.',
  },
  {
    number: '04',
    title: 'Credibilidade',
    description:
      'Compromisso verdadeiro com a região e com a segurança de quem confia em nosso trabalho.',
  },
];

export function AboutPage() {
  const { settings } = useSiteSettings();
  return (
    <div className="bg-[#FAF6EF] pb-20">
      {/* Cabeçalho institucional */}
      <section className="border-b border-[#E6DFD3] bg-[#FFFFFF] py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
                Sobre a CLC Imobiliária
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-tight font-medium text-[#222222] sm:text-5xl">
                Novos endereços. Novos caminhos.
              </h1>

              {/* Texto institucional oficial definido no projeto */}
              <div className="mt-6 space-y-4 text-base leading-[1.8] text-[#4A4844]">
                <p>
                  A CLC Imobiliária nasce com o propósito de conectar pessoas a novas
                  possibilidades. Atuamos na intermediação de compra, venda e locação de imóveis,
                  terrenos e oportunidades imobiliárias, oferecendo um atendimento pautado pela
                  confiança, pelo respeito, pelo profissionalismo e pela credibilidade.
                </p>
                <p>
                  Acreditamos que cada imóvel representa mais do que um endereço: representa uma
                  decisão, uma conquista e uma nova etapa da vida.
                </p>
                <p>
                  Nosso compromisso é compreender as necessidades de cada cliente e ajudá-lo a
                  encontrar oportunidades adequadas aos seus objetivos.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[4/3] overflow-hidden border border-[#E6DFD3] bg-[#F2ECE1]">
                <SafeImage
                  src={MEDIA_ASSETS.heroResidence}
                  alt="Arquitetura residencial contemporânea com luz natural"
                  fallbackTitle="CLC Imobiliária"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pilares institucionais */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
            Pilares institucionais
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#222222] sm:text-4xl">
            Os princípios que orientam cada atendimento
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((item) => (
            <div key={item.number} className="border border-[#E6DFD3] bg-[#FFFFFF] p-7">
              <span className="font-serif text-xl font-medium text-[#C9A03B] tabular-nums">
                {item.number}.
              </span>
              <h3 className="mt-2 font-serif text-2xl font-medium text-[#222222]">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#4A4844]">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Apresentação profissional de Caroline (atualizável ao vivo pelo painel administrativo) */}
      <section className="border-y border-[#E6DFD3] bg-[#FFFFFF] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              {settings.aboutLeaderPhotoUrl ? (
                <div className="aspect-[4/5] overflow-hidden border border-[#E6DFD3] bg-[#FAF6EF]">
                  <SafeImage
                    src={settings.aboutLeaderPhotoUrl}
                    alt={settings.responsibleName || 'Caroline — CLC Imobiliária'}
                    fallbackTitle="Caroline — CLC Imobiliária"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/5] flex-col items-center justify-center border border-dashed border-[#C9A03B]/60 bg-[#FAF6EF] p-8 text-center">
                  <p className="font-serif text-2xl font-medium text-[#222222]">
                    {settings.responsibleName || 'Caroline'}
                  </p>
                  <p className="mt-2 text-xs font-medium tracking-[0.14em] uppercase text-[#A6822A]">
                    CLC Imobiliária
                  </p>
                  <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#6E675F]">
                    Espaço reservado para a fotografia institucional oficial, configurável a qualquer
                    momento pelo Painel Administrativo.
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
                Liderança e atendimento
              </p>
              <h2 className="font-serif text-3xl font-medium text-[#222222] sm:text-4xl">
                {settings.responsibleName || 'Apresentação profissional de Caroline'}
              </h2>
              {settings.creci && (
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#6E675F]">
                  CRECI {settings.creci}
                </p>
              )}
              {settings.aboutLeaderBio ? (
                <div className="space-y-4 text-sm leading-[1.85] text-[#4A4844] whitespace-pre-line">
                  {settings.aboutLeaderBio}
                </div>
              ) : (
                <>
                  <p className="text-sm leading-[1.8] text-[#4A4844]">
                    Esta seção está estruturada para receber a apresentação oficial de Caroline, sua
                    trajetória profissional, fotografias institucionais e informações de atuação
                    junto à CLC Imobiliária.
                  </p>
                  <div className="border border-[#E6DFD3] bg-[#FAF6EF] p-5 text-xs leading-relaxed text-[#4A4844]">
                    Por respeito à veracidade das informações institucionais, nenhum dado biográfico
                    ou registro profissional é preenchido automaticamente — basta atualizar na aba
                    Configurações &amp; Marca do Painel Administrativo.
                  </div>
                </>
              )}
              <div className="pt-2">
                <AppLink
                  to="/contato"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#222222] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:bg-[#3A3835]"
                >
                  <span>Falar com a CLC Imobiliária</span>
                  <ArrowRight className="h-4 w-4 text-[#E5CCA0]" />
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Presença regional */}
      <section className="mx-auto max-w-[1440px] px-4 pt-16 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A6822A]">
            Região de atuação
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#222222] sm:text-4xl">
            Conhecemos a região. Entendemos as suas necessidades.
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {REGIONAL_CITIES.map((city) => (
            <AppLink
              key={city.slug}
              to={`/regiao/${city.slug}`}
              className="group border border-[#E6DFD3] bg-[#FFFFFF] p-6 transition-colors hover:border-[#C9A03B]"
            >
              <div className="flex items-center gap-1.5 text-xs text-[#A6822A]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{city.microregion}</span>
              </div>
              <h3 className="mt-2 font-serif text-2xl font-medium text-[#222222] group-hover:text-[#A6822A]">
                {city.name}, {city.state}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4A4844]">{city.headline}</p>
            </AppLink>
          ))}
        </div>
      </section>
    </div>
  );
}
