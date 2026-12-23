import type { Metadata } from 'next'

import { DocumentTypeView } from '@/components/public/DocumentTypeView'

export const metadata: Metadata = {
  title: 'Détail du document',
  description: 'Conditions, informations demandées et pièces justificatives pour ce document.',
}

export default function DocumentTypePage() {
  return <DocumentTypeView />
}
