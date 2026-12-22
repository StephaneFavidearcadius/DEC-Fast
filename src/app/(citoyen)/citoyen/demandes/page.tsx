import type { Metadata } from 'next'

import { CitizenRequestsView } from '@/components/citizen/CitizenRequestsView'

export const metadata: Metadata = {
  title: 'Mes demandes',
  description: 'Suivez l’avancement de vos demandes de documents de démonstration DEC Fast.',
}

export default function CitizenRequestsPage() {
  return <CitizenRequestsView />
}
