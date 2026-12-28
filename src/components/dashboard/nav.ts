import { Award, Bell, ClipboardList, FileText, LayoutDashboard, Plus, Settings, User, Users, type LucideIcon } from 'lucide-react'

import type { Permission, Role } from '@/lib/decfast/types'

export type NavIcon = LucideIcon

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
    icon: LayoutDashboard,
    description: 'Synthèse de vos demandes, documents disponibles et notifications.',
  },
  {
    href: '/citoyen/demandes',
    label: 'Mes demandes',
    icon: FileText,
    description: 'Suivez l’avancement de chaque demande.',
    badge: 'citizenRequests',
  },
  {
    href: '/citoyen/demandes/nouvelle',
    label: 'Nouvelle demande',
    icon: Plus,
    description: 'Déposez une nouvelle demande de document.',
  },
  {
    href: '/citoyen/notifications',
    label: 'Notifications',
    icon: Bell,
    description: 'Retrouvez les messages liés à vos demandes.',
    badge: 'unread',
  },
  {
    href: '/citoyen/profil',
    label: 'Mon profil',
    icon: User,
    description: 'Informations de votre compte citoyen.',
  },
]

const STAFF_NAV: readonly NavItem[] = [
  {
    href: '/admin',
    label: 'Tableau de bord',
    icon: LayoutDashboard,
    description: 'Vue d’ensemble du traitement des demandes.',
  },
  {
    href: '/admin/demandes',
    label: 'Demandes',
    icon: FileText,
    description: 'File de traitement : vérification, décisions et documents.',
    badge: 'openRequests',
  },
  {
    href: '/admin/types-documents',
    label: 'Types de documents',
    icon: Award,
    description: 'Catalogue, champs de formulaire et pièces requises.',
    permission: 'document_types.manage',
  },
  {
    href: '/admin/agents',
    label: 'Comptes agents',
    icon: Users,
    description: 'Comptes agents et administrateurs.',
    permission: 'agents.manage',
  },
  {
    href: '/admin/audit',
    label: 'Journal d’audit',
    icon: ClipboardList,
    description: 'Traçabilité des actions sensibles.',
    permission: 'audit.read',
  },
  {
    href: '/admin/parametres',
    label: 'Paramètres',
    icon: Settings,
    description: 'Paramètres du service et réinitialisation des données.',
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
