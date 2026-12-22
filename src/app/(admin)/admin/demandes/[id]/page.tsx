'use client'

import { useParams } from 'next/navigation'

import { AdminRequestDetailView } from '@/components/admin/AdminRequestDetailView'
import { PageLoading } from '@/components/layout/ui'

export default function AdminRequestDetailPage() {
  const params = useParams<{ id: string }>()
  const id = typeof params?.id === 'string' ? params.id : ''
  if (!id) return <PageLoading label="Chargement du dossier" />
  return <AdminRequestDetailView requestId={id} />
}
