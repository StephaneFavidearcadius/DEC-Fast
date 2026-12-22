import type { ReactNode } from 'react'

import { DashboardShell } from '@/components/dashboard/DashboardShell'

export default function AdminAreaLayout({ children }: { children: ReactNode }) {
  return <DashboardShell area="staff">{children}</DashboardShell>
}
