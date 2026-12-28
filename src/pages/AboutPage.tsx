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
    <div className="bg-[#FCF5EE] pb-20">
      {/* Cabeçalho institucional */}
      <section className="border-b border-[#E8DDCD] bg-[#FFFFFF] py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
                Sobre a Novo Solo
              </p>
              <h1 className="mt-2 font-serif text-4xl leading-tight font-medium text-[#3B2614] sm:text-5xl">
                Semeando novos lares, novas histórias.
              </h1>

              {/* Texto institucional oficial definido no projeto */}
              <div className="mt-6 space-y-4 text-base leading-[1.8] text-[#5A4A3C]">
                <p>
                  A Novo Solo nasce com o propósito de conectar pessoas a novas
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
              <div className="aspect-[4/3] overflow-hidden border border-[#E8DDCD] bg-[#F4EADC]">
                <SafeImage
                  src={MEDIA_ASSETS.heroResidence}
                  alt="Arquitetura residencial contemporânea com luz natural"
                  fallbackTitle="Novo Solo"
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
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
            Pilares institucionais
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#3B2614] sm:text-4xl">
            Os princípios que orientam cada atendimento
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((item) => (
            <div key={item.number} className="border border-[#E8DDCD] bg-[#FFFFFF] p-7">
              <span className="font-serif text-xl font-medium text-[#C3853A] tabular-nums">
                {item.number}.
              </span>
              <h3 className="mt-2 font-serif text-2xl font-medium text-[#3B2614]">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5A4A3C]">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Apresentação profissional de Caroline (atualizável ao vivo pelo painel administrativo) */}
      <section className="border-y border-[#E8DDCD] bg-[#FFFFFF] py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              {settings.aboutLeaderPhotoUrl ? (
                <div className="aspect-[4/5] overflow-hidden border border-[#E8DDCD] bg-[#FCF5EE]">
                  <SafeImage
                    src={settings.aboutLeaderPhotoUrl}
                    alt={settings.responsibleName || 'Caroline — Novo Solo'}
                    fallbackTitle="Caroline — Novo Solo"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/5] flex-col items-center justify-center border border-dashed border-[#C3853A]/60 bg-[#FCF5EE] p-8 text-center">
                  <p className="font-serif text-2xl font-medium text-[#3B2614]">
                    {settings.responsibleName || 'Caroline'}
                  </p>
                  <p className="mt-2 text-xs font-medium tracking-[0.14em] uppercase text-[#8F5A22]">
                    Novo Solo
                  </p>
                  <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#7A6A5A]">
                    Espaço reservado para a fotografia institucional oficial, configurável a qualquer
                    momento pelo Painel Administrativo.
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
                Liderança e atendimento
              </p>
              <h2 className="font-serif text-3xl font-medium text-[#3B2614] sm:text-4xl">
                {settings.responsibleName || 'Apresentação profissional de Caroline'}
              </h2>
              {settings.creci && (
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#7A6A5A]">
                  CRECI {settings.creci}
                </p>
              )}
              {settings.aboutLeaderBio ? (
                <div className="space-y-4 text-sm leading-[1.85] text-[#5A4A3C] whitespace-pre-line">
                  {settings.aboutLeaderBio}
                </div>
              ) : (
                <>
                  <p className="text-sm leading-[1.8] text-[#5A4A3C]">
                    Esta seção está estruturada para receber a apresentação oficial de Caroline, sua
                    trajetória profissional, fotografias institucionais e informações de atuação
                    junto à Novo Solo.
                  </p>
                  <div className="border border-[#E8DDCD] bg-[#FCF5EE] p-5 text-xs leading-relaxed text-[#5A4A3C]">
                    Por respeito à veracidade das informações institucionais, nenhum dado biográfico
                    ou registro profissional é preenchido automaticamente — basta atualizar na aba
                    Configurações &amp; Marca do Painel Administrativo.
                  </div>
                </>
              )}
              <div className="pt-2">
                <AppLink
                  to="/contato"
                  className="inline-flex min-h-[44px] items-center gap-2 bg-[#3B2614] px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] transition-colors hover:bg-[#4A3626]"
                >
                  <span>Falar com a Novo Solo</span>
                  <ArrowRight className="h-4 w-4 text-[#EBC79A]" />
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Presença regional */}
      <section className="mx-auto max-w-[1440px] px-4 pt-16 sm:px-6 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F5A22]">
            Região de atuação
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#3B2614] sm:text-4xl">
            Conhecemos a região. Entendemos as suas necessidades.
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {REGIONAL_CITIES.map((city) => (
            <AppLink
              key={city.slug}
              to={`/regiao/${city.slug}`}
              className="group border border-[#E8DDCD] bg-[#FFFFFF] p-6 transition-colors hover:border-[#C3853A]"
            >
              <div className="flex items-center gap-1.5 text-xs text-[#8F5A22]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{city.microregion}</span>
              </div>
              <h3 className="mt-2 font-serif text-2xl font-medium text-[#3B2614] group-hover:text-[#8F5A22]">
                {city.name}, {city.state}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5A4A3C]">{city.headline}</p>
            </AppLink>
          ))}
        </div>
      </section>
    </div>
  );
}
