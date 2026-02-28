type Props = {
  params: Promise<{ locale: 'pt' | 'en' }>
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params

  return (
    <section
      style={{ padding: '4rem 2rem', textAlign: 'center', fontFamily: 'system-ui' }}
      aria-label="Homepage placeholder"
    >
      <h1 style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '1rem' }}>
        Fábio — Senior Software Engineer
      </h1>
      <p style={{ fontSize: '1.125rem', opacity: 0.7 }}>
        {locale === 'pt'
          ? 'Página em construção — milestones a caminho.'
          : 'Page under construction — milestones in progress.'}
      </p>
    </section>
  )
}
