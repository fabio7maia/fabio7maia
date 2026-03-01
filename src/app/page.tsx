import { redirect } from 'next/navigation'

// Redirect root to default locale (pt)
export default function RootPage() {
  redirect('/pt')
}
