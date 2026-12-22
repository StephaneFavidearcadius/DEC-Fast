import type { Metadata } from 'next'

import { AdminDashboardView } from '@/components/admin/AdminDashboardView'

export const metadata: Metadata = {
  title: 'Tableau de bord back-office',
  description: 'Tableau de bord de traitement des demandes de démonstration DEC Fast.',
}

export default function AdminHomePage() {
  return <AdminDashboardView />
}
