import type { Metadata } from 'next'

import { AdminDocumentTypesView } from '@/components/admin/AdminDocumentTypesView'
import { AdminGate } from '@/components/admin/AdminGate'

export const metadata: Metadata = {
  title: 'Types de documents',
  description: 'Catalogue, formulaires dynamiques et pièces justificatives des documents de démonstration DEC Fast.',
}

export default function AdminDocumentTypesPage() {
  return (
    <AdminGate permission="document_types.manage">
      <AdminDocumentTypesView />
    </AdminGate>
  )
}
