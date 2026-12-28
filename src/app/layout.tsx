import '@fontsource-variable/urbanist'
import './globals.css'

import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { RevealMotion } from '@/components/motion/RevealMotion'
import { AppProvider } from '@/components/providers/AppProvider'

export const metadata: Metadata = {
  title: {
    default: 'DEC Fast · Demandes de diplômes et attestations',
    template: '%s · DEC Fast',
  },
  description:
    'DEC Fast permet de demander et suivre ses diplômes et attestations scolaires en ligne : espace citoyen, traitement des dossiers, téléchargement des documents et vérification publique par QR code.',
  applicationName: 'DEC Fast',
  keywords: ['DEC Fast', 'diplômes', 'attestations', 'démarche en ligne', 'suivi de demande', 'vérification de document'],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <AppProvider>
          {children}
          <RevealMotion />
        </AppProvider>
      </body>
    </html>
  )
}
