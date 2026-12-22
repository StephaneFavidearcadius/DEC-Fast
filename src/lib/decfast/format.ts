export const APP_NAME = 'DEC Fast'
export const DEMO_NOTICE = 'DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE'

export function formatDateTime(iso: string | undefined | null): string {
  if (!iso) return 'Non renseigné'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Date invalide'
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatDate(iso: string | undefined | null): string {
  if (!iso) return 'Non renseigné'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Date invalide'
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function formatShortDate(iso: string | undefined | null): string {
  if (!iso) return 'Non renseigné'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Date invalide'
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

export function timeAgo(iso: string, now: Date = new Date()): string {
  const date = new Date(iso)
  const diffMs = now.getTime() - date.getTime()
  if (Number.isNaN(diffMs)) return 'Date invalide'
  const minutes = Math.round(diffMs / 60_000)
  if (minutes < 1) return 'À l’instant'
  if (minutes < 60) return `Il y a ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `Il y a ${hours} h`
  const days = Math.round(hours / 24)
  if (days <= 1) return 'Hier'
  if (days < 30) return `Il y a ${days} jours`
  return formatShortDate(iso)
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 o'
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

export function initialsOf(firstName: string, lastName: string): string {
  const first = firstName.trim().charAt(0)
  const last = lastName.trim().charAt(0)
  return `${first}${last}`.toUpperCase() || 'DF'
}

export function fullNameOf(person: { firstName: string; lastName: string }): string {
  return `${person.firstName} ${person.lastName}`.trim()
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 4) return '•• •• •• ••'
  return `${phone.slice(0, phone.indexOf(digits.slice(-2))).trim()} •• •• •• ${digits.slice(-2)}`
}

export function fileExtension(filename: string): string {
  const index = filename.lastIndexOf('.')
  if (index < 0) return ''
  return filename.slice(index + 1).toLowerCase()
}

export function sanitizeFilename(filename: string): string {
  const base = filename.replace(/^.*[\\/]/, '').replace(/[^\w.\-() ]+/g, '_').trim()
  const cleaned = base.replace(/\s+/g, ' ')
  return cleaned.length > 0 ? cleaned.slice(0, 120) : 'piece-jointe'
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count > 1 ? plural : singular}`
}

export function percent(part: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((part / total) * 100)
}

export function formatLongDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}
