'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, LockPasswordIcon } from '@hugeicons/core-free-icons'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { EmptyState, PageLoading, Panel, primaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { hasPermission } from '@/lib/decfast/permissions'
import type { Permission } from '@/lib/decfast/types'

export function AdminGate({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { state, session } = useApp()
  if (!state) return <PageLoading label="Vérification des permissions" />
  const account = state.accounts.find((item) => item.id === session?.userId)
  const allowed = Boolean(account && session && account.isActive && session.role === account.role && hasPermission(account.role, permission))
  if (!allowed) {
    return (
      <Panel className="p-6">
        <EmptyState
          icon={<HugeiconsIcon icon={LockPasswordIcon} className="size-5" />}
          title="Accès réservé aux administrateurs"
          description="Votre rôle ne dispose pas de cette permission. Vous pouvez continuer à traiter les demandes de démonstration depuis la file de traitement."
        >
          <Link href="/admin/demandes" className={primaryButtonClass}>
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
            Retour à la file de traitement
          </Link>
        </EmptyState>
      </Panel>
    )
  }
  return <>{children}</>
}
