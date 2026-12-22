import '@fontsource-variable/urbanist'
import './globals.css'

import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { AppProvider } from '@/components/providers/AppProvider'

export const metadata: Metadata = {
  title: {
    default: 'DEC Fast · Démonstration de demandes de diplômes et attestations',
    template: '%s · DEC Fast',
  },
  description:
    'DEC Fast est une démonstration fictive et indépendante de demande et de suivi de diplômes et attestations scolaires : espace citoyen, back-office agent, PDF de démonstration et vérification publique sans données personnelles.',
  applicationName: 'DEC Fast',
  keywords: ['DEC Fast', 'démonstration', 'diplômes', 'attestations', 'démarche en ligne', 'données fictives'],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f6f8' },
    { media: '(prefers-color-scheme: dark)', color: '#07090d' },
  ],
}

const THEME_SCRIPT = `(function () {
  try {
    var stored = window.localStorage.getItem('decfast-theme');
    var theme =
      stored === 'light' || stored === 'dark'
        ? stored
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    var root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  } catch (error) {
    // Le stockage est optionnel : le thème clair reste appliqué par défaut.
  }
})();`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  )
}
