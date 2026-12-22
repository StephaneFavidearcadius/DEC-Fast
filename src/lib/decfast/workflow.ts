import type { RequestStatus, RetrievalMethod } from './types'

export type StatusTone = 'neutral' | 'muted' | 'info' | 'accent' | 'warning' | 'success' | 'danger'

export type StatusMeta = {
  label: string
  description: string
  tone: StatusTone
  /** Étape du parcours citoyen (1 à 6), null pour un rejet. */
  step: number | null
}

export const STATUS_ORDER: readonly RequestStatus[] = [
  'submitted',
  'under_review',
  'additional_info_required',
  'processing',
  'document_preparation',
  'available',
  'completed',
  'rejected',
]

export const STATUS_META: Record<RequestStatus, StatusMeta> = {
  submitted: {
    label: 'Soumise',
    description: 'La demande vient d’être reçue par le service de démonstration.',
    tone: 'neutral',
    step: 1,
  },
  under_review: {
    label: 'À vérifier',
    description: 'Les informations et les pièces sont en cours de vérification.',
    tone: 'info',
    step: 2,
  },
  additional_info_required: {
    label: 'Complément requis',
    description: 'Un complément ou une pièce lisible est attendu pour poursuivre.',
    tone: 'warning',
    step: 2,
  },
  processing: {
    label: 'En traitement',
    description: 'La demande a été acceptée et prise en charge par un agent.',
    tone: 'accent',
    step: 3,
  },
  document_preparation: {
    label: 'En préparation',
    description: 'Le document de démonstration est en cours de préparation.',
    tone: 'accent',
    step: 4,
  },
  available: {
    label: 'Disponible',
    description: 'Le document de démonstration peut être consulté et téléchargé.',
    tone: 'success',
    step: 5,
  },
  completed: {
    label: 'Terminée',
    description: 'Le parcours de délivrance simulé est terminé.',
    tone: 'success',
    step: 6,
  },
  rejected: {
    label: 'Rejetée',
    description: 'La demande a été refusée. Le motif est indiqué dans le dossier.',
    tone: 'danger',
    step: null,
  },
}

export const CITIZEN_STEPS: readonly { step: number; label: string; short: string }[] = [
  { step: 1, label: 'Demande soumise', short: 'Soumise' },
  { step: 2, label: 'Vérification des pièces', short: 'À vérifier' },
  { step: 3, label: 'Traitement du dossier', short: 'En traitement' },
  { step: 4, label: 'Préparation du document', short: 'En préparation' },
  { step: 5, label: 'Document disponible', short: 'Disponible' },
  { step: 6, label: 'Dossier terminé', short: 'Terminée' },
]

export type WorkflowActionId =
  | 'take_charge'
  | 'request_info'
  | 'resume_review'
  | 'accept'
  | 'start_preparation'
  | 'make_available'
  | 'close'
  | 'reject'

export type WorkflowActionDef = {
  id: WorkflowActionId
  from: readonly RequestStatus[]
  to: RequestStatus
  label: string
  description: string
  tone: 'primary' | 'neutral' | 'danger'
  requiresComment: boolean
  commentLabel?: string
  commentPlaceholder?: string
  successMessage: string
}

export const WORKFLOW_ACTIONS: Record<WorkflowActionId, WorkflowActionDef> = {
  take_charge: {
    id: 'take_charge',
    from: ['submitted'],
    to: 'under_review',
    label: 'Prendre en charge',
    description: 'Le dossier entre en vérification et vous êtes désigné comme agent référent.',
    tone: 'primary',
    requiresComment: false,
    commentLabel: 'Observation facultative',
    commentPlaceholder: 'Ex. : dossier reçu, pièces en cours de contrôle.',
    successMessage: 'Dossier pris en charge.',
  },
  request_info: {
    id: 'request_info',
    from: ['under_review', 'processing'],
    to: 'additional_info_required',
    label: 'Demander un complément',
    description: 'Le citoyen devra fournir une précision ou remplacer une pièce. Le motif est obligatoire.',
    tone: 'neutral',
    requiresComment: true,
    commentLabel: 'Motif de la demande de complément',
    commentPlaceholder: 'Ex. : le relevé de notes est trop sombre, merci d’envoyer un fichier lisible.',
    successMessage: 'Complément demandé au citoyen.',
  },
  resume_review: {
    id: 'resume_review',
    from: ['additional_info_required'],
    to: 'under_review',
    label: 'Reprendre la vérification',
    description: 'Le complément a été transmis : le dossier repasse en vérification.',
    tone: 'primary',
    requiresComment: false,
    commentLabel: 'Observation facultative',
    commentPlaceholder: 'Ex. : complément reçu, contrôle en cours.',
    successMessage: 'Vérification reprise.',
  },
  accept: {
    id: 'accept',
    from: ['under_review'],
    to: 'processing',
    label: 'Accepter la demande',
    description: 'Les informations et les pièces sont jugées conformes pour la démonstration.',
    tone: 'primary',
    requiresComment: false,
    commentLabel: 'Observation facultative',
    commentPlaceholder: 'Ex. : pièces conformes, demande acceptée.',
    successMessage: 'Demande acceptée et mise en traitement.',
  },
  start_preparation: {
    id: 'start_preparation',
    from: ['processing'],
    to: 'document_preparation',
    label: 'Lancer la préparation',
    description: 'Le document de démonstration passe en préparation.',
    tone: 'primary',
    requiresComment: false,
    commentLabel: 'Observation facultative',
    commentPlaceholder: 'Ex. : préparation du document de démonstration lancée.',
    successMessage: 'Document en préparation.',
  },
  make_available: {
    id: 'make_available',
    from: ['document_preparation'],
    to: 'available',
    label: 'Rendre disponible',
    description: 'Génère la référence de démonstration et rend le PDF téléchargeable par le citoyen.',
    tone: 'primary',
    requiresComment: false,
    commentLabel: 'Observation facultative',
    commentPlaceholder: 'Ex. : document de démonstration prêt.',
    successMessage: 'Document de démonstration disponible.',
  },
  close: {
    id: 'close',
    from: ['available'],
    to: 'completed',
    label: 'Clôturer le dossier',
    description: 'Le parcours simulé est terminé. Le document reste consultable par le citoyen.',
    tone: 'neutral',
    requiresComment: false,
    commentLabel: 'Observation facultative',
    commentPlaceholder: 'Ex. : dossier clôturé.',
    successMessage: 'Dossier clôturé.',
  },
  reject: {
    id: 'reject',
    from: ['submitted', 'under_review', 'additional_info_required', 'processing', 'document_preparation'],
    to: 'rejected',
    label: 'Rejeter la demande',
    description: 'Le rejet est définitif dans ce scénario et exige un motif clair pour le citoyen.',
    tone: 'danger',
    requiresComment: true,
    commentLabel: 'Motif du rejet',
    commentPlaceholder: 'Ex. : les informations saisies ne correspondent pas aux pièces fournies.',
    successMessage: 'Demande rejetée.',
  },
}

export function allowedActionsFor(status: RequestStatus): WorkflowActionDef[] {
  return Object.values(WORKFLOW_ACTIONS).filter((action) => action.from.includes(status))
}

export function canRunAction(status: RequestStatus, actionId: WorkflowActionId): boolean {
  return WORKFLOW_ACTIONS[actionId].from.includes(status)
}

export const RETRIEVAL_LABELS: Record<RetrievalMethod, string> = {
  digital: 'Téléchargement numérique',
  physical_delivery: 'Livraison physique',
  physical_pickup: 'Retrait physique',
}

export const RETRIEVAL_DESCRIPTIONS: Record<RetrievalMethod, string> = {
  digital: 'PDF de démonstration téléchargeable depuis l’espace citoyen.',
  physical_delivery: 'Option configurable, non opérationnelle dans ce MVP.',
  physical_pickup: 'Option configurable, non opérationnelle dans ce MVP.',
}

export const DOCUMENT_STATUS_LABELS: Record<string, string> = {
  received: 'Reçue',
  verified: 'Vérifiée',
  to_replace: 'À remplacer',
  non_compliant: 'Non conforme',
}

export const DOCUMENT_STATUS_TONES: Record<string, StatusTone> = {
  received: 'info',
  verified: 'success',
  to_replace: 'warning',
  non_compliant: 'danger',
}
