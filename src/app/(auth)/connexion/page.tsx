import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/AuthShell'
import { CitizenAuthView } from '@/components/auth/CitizenAuthView'

export const metadata: Metadata = {
  title: 'Connexion citoyen',
  description: 'Connectez-vous à l’espace citoyen DEC Fast avec votre NPI et un code OTP.',
}

export default function CitizenLoginPage() {
  return (
    <AuthShell mode="citizen">
      <CitizenAuthView />
    </AuthShell>
  )
}
