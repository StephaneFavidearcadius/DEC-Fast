import type { Metadata } from 'next'

import { CatalogView } from '@/components/public/CatalogView'

export const metadata: Metadata = {
  title: 'Catalogue des documents',
  description: 'Découvrez les documents scolaires fictifs proposés par la démonstration DEC Fast : CEP, BEPC, attestation de réussite et relevé de notes.',
}

export default function DocumentsPage() {
  return <CatalogView />
}
