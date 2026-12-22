import type { Metadata } from 'next'

import { AdminAgentsView } from '@/components/admin/AdminAgentsView'
import { AdminGate } from '@/components/admin/AdminGate'

export const metadata: Metadata = {
  title: 'Comptes agents',
  description: 'Gestion des comptes agents et administrateurs de démonstration DEC Fast.',
}

export default function AdminAgentsPage() {
  return (
    <AdminGate permission="agents.manage">
      <AdminAgentsView />
    </AdminGate>
  )
}
