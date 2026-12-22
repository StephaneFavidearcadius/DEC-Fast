import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/AuthShell'
import { StaffAuthView } from '@/components/auth/StaffAuthView'

export const metadata: Metadata = {
  title: 'Connexion agent',
  description: 'Connectez-vous au back-office de démonstration DEC Fast avec un compte agent ou administrateur fictif.',
}

export default function StaffLoginPage() {
  return (
    <AuthShell mode="staff">
      <StaffAuthView />
    </AuthShell>
  )
}
