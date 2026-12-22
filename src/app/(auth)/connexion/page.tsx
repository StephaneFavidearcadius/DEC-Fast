import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/AuthShell'
import { CitizenAuthView } from '@/components/auth/CitizenAuthView'

export const metadata: Metadata = {
  title: 'Connexion citoyen',
  description: 'Connectez-vous à l’espace citoyen de démonstration DEC Fast avec un NPI fictif et un code OTP de test.',
}

export default function CitizenLoginPage() {
  return (
    <AuthShell mode="citizen">
      <CitizenAuthView />
    </AuthShell>
  )
}
