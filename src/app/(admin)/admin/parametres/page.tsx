import type { Metadata } from 'next'

import { AdminGate } from '@/components/admin/AdminGate'
import { AdminSettingsView } from '@/components/admin/AdminSettingsView'

export const metadata: Metadata = {
  title: 'Paramètres',
  description: 'Paramètres fonctionnels de la démonstration DEC Fast.',
}

export default function AdminSettingsPage() {
  return (
    <AdminGate permission="settings.manage">
      <AdminSettingsView />
    </AdminGate>
  )
}
