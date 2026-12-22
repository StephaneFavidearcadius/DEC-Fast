import type { Metadata } from 'next'
import { Suspense } from 'react'

import { AdminRequestsView } from '@/components/admin/AdminRequestsView'
import { PageLoading } from '@/components/layout/ui'

export const metadata: Metadata = {
  title: 'File de traitement',
  description: 'Demandes de démonstration à vérifier et à traiter dans le back-office DEC Fast.',
}

export default function AdminRequestsPage() {
  return (
    <Suspense fallback={<PageLoading label="Chargement de la file de demandes" />}>
      <AdminRequestsView />
    </Suspense>
  )
}
