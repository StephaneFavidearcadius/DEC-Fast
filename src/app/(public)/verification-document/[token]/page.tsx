import type { Metadata } from 'next'

import { VerificationResultView } from '@/components/public/VerificationView'

export const metadata: Metadata = {
  title: 'Résultat de la vérification',
  description: 'Résultat public de vérification d’un document de démonstration DEC Fast, sans donnée personnelle.',
}

export default function VerificationResultPage() {
  return <VerificationResultView />
}
