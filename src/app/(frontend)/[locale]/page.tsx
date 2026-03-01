import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { buildMetadata, personJsonLd } from '../../../lib/seo'
import { HeroSection } from '../../../components/sections/HeroSection'
import { BentoGrid } from '../../../components/sections/BentoGrid'
import { AboutSection } from '../../../components/sections/AboutSection'
import { ContactSection } from '../../../components/sections/ContactSection'
import { submitContactForm } from './actions/contact'

type Props = {
  params: Promise<{ locale: 'pt' | 'en' }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const titles = {
    pt: 'Fábio — Senior Software Engineer',
    en: 'Fábio — Senior Software Engineer',
  }
  const descriptions = {
    pt: 'Transformação digital enterprise, IA aplicada e engenharia de software de alto desempenho.',
    en: 'Enterprise digital transformation, applied AI and high-performance software engineering.',
  }
  return buildMetadata({
    title: titles[locale],
    description: descriptions[locale],
    locale,
    path: '',
  })
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  const jsonLd = personJsonLd(locale)
  const tHero = await getTranslations({ locale, namespace: 'hero' })
  const tContact = await getTranslations({ locale, namespace: 'contact' })

  // Static bento cards (TODO M5: fetch from SiteSettings global)
  type BentoCard = {
    title: string
    metric?: string
    description?: string
    size?: 'sm' | 'md' | 'lg'
    icon?: string
  }
  const bentoCards: BentoCard[] =
    locale === 'pt'
      ? [
          {
            title: 'Anos de Experiência',
            metric: '10+',
            size: 'sm',
            icon: '🏆',
          },
          {
            title: 'Liderança de Equipas',
            metric: '50+',
            description: 'Engenheiros liderados em transformações enterprise na Millennium BCP',
            size: 'md',
            icon: '👥',
          },
          {
            title: 'Domínios',
            metric: '5+',
            description: 'Banking · IA · Manufactura · Saúde · Retalho',
            size: 'md',
            icon: '🌐',
          },
          {
            title: 'Sistemas em Produção',
            description: 'Plataformas de alto desempenho entregues a escala enterprise',
            size: 'sm',
            icon: '🚀',
          },
          {
            title: 'IA Aplicada',
            description: 'LLMs, RAG, automação e I&D em ambientes de produção reais',
            size: 'md',
            icon: '🤖',
          },
          {
            title: 'Código Aberto',
            description: 'Contribuições e projetos open-source publicados',
            size: 'sm',
            icon: '⚡',
          },
        ]
      : [
          {
            title: 'Years of Experience',
            metric: '10+',
            size: 'sm',
            icon: '🏆',
          },
          {
            title: 'Team Leadership',
            metric: '50+',
            description: 'Engineers led across enterprise transformations at Millennium BCP',
            size: 'md',
            icon: '👥',
          },
          {
            title: 'Industry Domains',
            metric: '5+',
            description: 'Banking · AI · Manufacturing · Health · Retail',
            size: 'md',
            icon: '🌐',
          },
          {
            title: 'Production Systems',
            description: 'High-performance platforms delivered at enterprise scale',
            size: 'sm',
            icon: '🚀',
          },
          {
            title: 'Applied AI',
            description: 'LLMs, RAG, automation and R&D in real production environments',
            size: 'md',
            icon: '🤖',
          },
          {
            title: 'Open Source',
            description: 'Published open-source contributions and projects',
            size: 'sm',
            icon: '⚡',
          },
        ]

  // Static about metrics (TODO M5: from SiteSettings)
  const aboutMetrics =
    locale === 'pt'
      ? [
          { value: '10+', label: 'Anos de Experiência' },
          { value: '50+', label: 'Engenheiros Liderados' },
          { value: '5+', label: 'Sectores de Indústria' },
          { value: '100+', label: 'Entregas em Produção' },
        ]
      : [
          { value: '10+', label: 'Years of Experience' },
          { value: '50+', label: 'Engineers Led' },
          { value: '5+', label: 'Industry Sectors' },
          { value: '100+', label: 'Production Deliveries' },
        ]

  const heroHeadline =
    locale === 'pt' ? 'Transformação Digital com Propósito' : 'Purposeful Digital Transformation'
  const heroSubheadline =
    locale === 'pt'
      ? 'Engenharia de software enterprise, IA aplicada e liderança técnica que gera resultados reais.'
      : 'Enterprise software engineering, applied AI and technical leadership that delivers real results.'

  const contactSubtitle =
    locale === 'pt'
      ? 'Partilhe o seu desafio e encontramos a solução juntos.'
      : "Share your challenge and let's find the solution together."

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSection
        headline={heroHeadline}
        subheadline={heroSubheadline}
        ctaPrimary={{ label: tHero('cta.primary'), href: '/cases' }}
        ctaSecondary={{ label: tHero('cta.secondary'), href: '#contact' }}
      />
      <BentoGrid cards={bentoCards} />
      <AboutSection title={locale === 'pt' ? 'Sobre Mim' : 'About Me'} metrics={aboutMetrics} />
      <ContactSection
        title={tContact('title')}
        subtitle={contactSubtitle}
        onSubmit={submitContactForm}
      />
    </>
  )
}
