import type { Metadata } from 'next'

import { CitizenHomeView } from '@/components/citizen/CitizenHomeView'

export const metadata: Metadata = {
  title: 'Espace citoyen',
  description: 'Tableau de bord citoyen DEC Fast : demandes, documents et notifications.',
}

export default function CitizenHomePage() {
  return <CitizenHomeView />
}
