import {
  Audit01Icon,
  Certificate01Icon,
  DashboardSquare01Icon,
  File01Icon,
  Notification03Icon,
  PlusSignIcon,
  Settings02Icon,
  UserGroupIcon,
  UserIcon,
} from '@hugeicons/core-free-icons'

import type { Permission, Role } from '@/lib/decfast/types'

export type NavIcon = typeof DashboardSquare01Icon

export type NavBadge = 'citizenRequests' | 'unread' | 'openRequests'

export type NavItem = {
  href: string
  label: string
  icon: NavIcon
  description: string
  badge?: NavBadge
  permission?: Permission
}

export const CITIZEN_NAV: readonly NavItem[] = [
  {
    href: '/citoyen',
    label: 'Vue d’ensemble',
    icon: DashboardSquare01Icon,
    description: 'Synthèse de vos demandes, documents disponibles et notifications.',
  },
  {
    href: '/citoyen/demandes',
    label: 'Mes demandes',
    icon: File01Icon,
    description: 'Suivez l’avancement de chaque demande fictive.',
    badge: 'citizenRequests',
  },
  {
    href: '/citoyen/demandes/nouvelle',
    label: 'Nouvelle demande',
    icon: PlusSignIcon,
    description: 'Déposez une nouvelle demande de document de démonstration.',
  },
  {
    href: '/citoyen/notifications',
    label: 'Notifications',
    icon: Notification03Icon,
    description: 'Retrouvez les messages liés à vos demandes.',
    badge: 'unread',
  },
  {
    href: '/citoyen/profil',
    label: 'Mon profil',
    icon: UserIcon,
    description: 'Informations fictives de votre compte citoyen de démonstration.',
  },
]

const STAFF_NAV: readonly NavItem[] = [
  {
    href: '/admin',
    label: 'Tableau de bord',
    icon: DashboardSquare01Icon,
    description: 'Vue d’ensemble du traitement des demandes fictives.',
  },
  {
    href: '/admin/demandes',
    label: 'Demandes',
    icon: File01Icon,
    description: 'File de traitement : vérification, décisions et documents.',
    badge: 'openRequests',
  },
  {
    href: '/admin/types-documents',
    label: 'Types de documents',
    icon: Certificate01Icon,
    description: 'Catalogue, champs de formulaire et pièces requises.',
    permission: 'document_types.manage',
  },
  {
    href: '/admin/agents',
    label: 'Comptes agents',
    icon: UserGroupIcon,
    description: 'Comptes agent et administrateur de la démonstration.',
    permission: 'agents.manage',
  },
  {
    href: '/admin/audit',
    label: 'Journal d’audit',
    icon: Audit01Icon,
    description: 'Traçabilité des actions sensibles de la démonstration.',
    permission: 'audit.read',
  },
  {
    href: '/admin/parametres',
    label: 'Paramètres',
    icon: Settings02Icon,
    description: 'Paramètres de démonstration et réinitialisation des données.',
    permission: 'settings.manage',
  },
]

export function staffNavFor(role: Role, permissions: readonly Permission[]): NavItem[] {
  if (role === 'admin') return [...STAFF_NAV]
  return STAFF_NAV.filter((item) => !item.permission || permissions.includes(item.permission))
}

export function navFor(area: 'citizen' | 'staff', role: Role, permissions: readonly Permission[]): NavItem[] {
  if (area === 'citizen') return [...CITIZEN_NAV]
  return staffNavFor(role, permissions)
}

/** Élément de navigation le plus précis correspondant au chemin courant. */
export function matchNavItem(pathname: string, items: readonly NavItem[]): NavItem | undefined {
  let best: NavItem | undefined
  for (const item of items) {
    const matches = pathname === item.href || pathname.startsWith(`${item.href}/`)
    if (!matches) continue
    if (!best || item.href.length > best.href.length) best = item
  }
  return best
}
