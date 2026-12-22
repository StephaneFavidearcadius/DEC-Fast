'use client'

import { useParams } from 'next/navigation'

import { CitizenRequestDetailView } from '@/components/citizen/CitizenRequestDetailView'
import { PageLoading } from '@/components/layout/ui'

export default function CitizenRequestDetailPage() {
  const params = useParams<{ id: string }>()
  const id = typeof params?.id === 'string' ? params.id : ''
  if (!id) return <PageLoading label="Chargement du dossier" />
  return <CitizenRequestDetailView requestId={id} />
}
