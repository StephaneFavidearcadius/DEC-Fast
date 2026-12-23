import type { Metadata } from 'next'

import { CitizenNotificationsView } from '@/components/citizen/CitizenNotificationsView'

export const metadata: Metadata = {
  title: 'Notifications',
  description: 'Notifications liées à vos demandes DEC Fast.',
}

export default function CitizenNotificationsPage() {
  return <CitizenNotificationsView />
}
