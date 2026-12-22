import type { Metadata } from 'next'

import { CitizenProfileView } from '@/components/citizen/CitizenProfileView'

export const metadata: Metadata = {
  title: 'Mon profil',
  description: 'Profil fictif de démonstration de l’espace citoyen DEC Fast.',
}

export default function CitizenProfilePage() {
  return <CitizenProfileView />
}
