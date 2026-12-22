import type { Permission, Role } from './types'

export const PERMISSION_LABELS: Record<Permission, string> = {
  'requests.read': 'Consulter les demandes accessibles à son service',
  'requests.review': 'Prendre en charge un dossier et vérifier les pièces',
  'requests.transition': 'Faire évoluer le statut d’une demande',
  'requests.comment': 'Ajouter une observation ou une note interne',
  'documents.verify': 'Marquer une pièce comme vérifiée ou non conforme',
  'documents.issue': 'Rendre un document de démonstration disponible',
  'documents.revoke': 'Révoquer un document de démonstration',
  'document_types.manage': 'Configurer les types de documents et les pièces requises',
  'agents.manage': 'Gérer les comptes agents et les rôles',
  'audit.read': 'Consulter le journal d’audit',
  'settings.manage': 'Modifier les paramètres fonctionnels du MVP',
}

export const ALL_PERMISSIONS = Object.keys(PERMISSION_LABELS) as Permission[]

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  citizen: [],
  agent: [
    'requests.read',
    'requests.review',
    'requests.transition',
    'requests.comment',
    'documents.verify',
    'documents.issue',
  ],
  admin: ALL_PERMISSIONS,
}

export const ROLE_LABELS: Record<Role, string> = {
  citizen: 'Citoyen',
  agent: 'Agent administratif',
  admin: 'Administrateur',
}

export function permissionsFor(role: Role): readonly Permission[] {
  return ROLE_PERMISSIONS[role]
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission)
}

export function isStaffRole(role: Role): role is 'agent' | 'admin' {
  return role === 'agent' || role === 'admin'
}
