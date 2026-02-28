import type { ReactNode } from 'react'

type Props = {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params

  return (
    <>
      <a href="#main-content" className="skip-to-content">
        {locale === 'pt' ? 'Ir para o conteúdo' : 'Skip to content'}
      </a>
      <main id="main-content">{children}</main>
    </>
  )
}
