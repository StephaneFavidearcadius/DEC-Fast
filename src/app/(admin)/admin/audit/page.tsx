import type { Metadata } from 'next'

import { AdminAuditView } from '@/components/admin/AdminAuditView'
import { AdminGate } from '@/components/admin/AdminGate'

export const metadata: Metadata = {
  title: 'Journal d’audit',
  description: 'Traçabilité des actions réalisées dans la démonstration DEC Fast.',
}

export default function AdminAuditPage() {
  return (
    <AdminGate permission="audit.read">
      <AdminAuditView />
    </AdminGate>
  )
}
