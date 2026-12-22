import type { Metadata } from 'next'

import { VerificationSearchView } from '@/components/public/VerificationView'

export const metadata: Metadata = {
  title: 'Vérifier un document',
  description: 'Vérifiez la validité de démonstration d’un document DEC Fast par sa référence ou son jeton, sans aucune donnée personnelle.',
}

export default function VerificationSearchPage() {
  return <VerificationSearchView />
}
