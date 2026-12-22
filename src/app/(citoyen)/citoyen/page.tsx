import type { Metadata } from 'next'

import { CitizenHomeView } from '@/components/citizen/CitizenHomeView'

export const metadata: Metadata = {
  title: 'Espace citoyen',
  description: 'Tableau de bord citoyen de démonstration DEC Fast : demandes, documents et notifications fictifs.',
}

export default function CitizenHomePage() {
  return <CitizenHomeView />
}
