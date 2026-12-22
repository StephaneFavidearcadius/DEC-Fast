import type { Metadata } from 'next'

import { DocumentTypeView } from '@/components/public/DocumentTypeView'

export const metadata: Metadata = {
  title: 'Détail du document',
  description: 'Conditions de démonstration, informations demandées et pièces justificatives fictives pour ce document.',
}

export default function DocumentTypePage() {
  return <DocumentTypeView />
}
