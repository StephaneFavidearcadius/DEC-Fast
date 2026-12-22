import type { Metadata } from 'next'
import { Suspense } from 'react'

import { NewRequestView } from '@/components/citizen/NewRequestView'
import { PageLoading } from '@/components/layout/ui'

export const metadata: Metadata = {
  title: 'Nouvelle demande',
  description: 'Déposez une nouvelle demande de document de démonstration DEC Fast en plusieurs étapes.',
}

export default function NewCitizenRequestPage() {
  return (
    <Suspense fallback={<PageLoading label="Chargement du formulaire" />}>
      <NewRequestView />
    </Suspense>
  )
}
