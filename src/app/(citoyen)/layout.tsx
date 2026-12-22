import type { ReactNode } from 'react'

import { DashboardShell } from '@/components/dashboard/DashboardShell'

export default function CitizenAreaLayout({ children }: { children: ReactNode }) {
  return <DashboardShell area="citizen">{children}</DashboardShell>
}
