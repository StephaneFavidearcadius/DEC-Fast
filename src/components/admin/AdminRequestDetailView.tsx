'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  Attachment01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Copy01Icon,
  File01Icon,
  InformationCircleIcon,
  Message01Icon,
  Note01Icon,
  QrCode01Icon,
  SecurityCheckIcon,
  ShieldCheckIcon,
  UserIcon,
  WorkflowSquare01Icon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { useMemo, useState, type FormEvent } from 'react'

import { GlassTabs, type GlassTabOption } from '@/components/liquid-glass'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogIcon,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import { GlassActionButton } from '@/components/liquid-glass'
import { toast } from '@/components/liquid-glass/glass-toast'
import {
  EmptyState,
  InfoNote,
  PageLoading,
  Panel,
  StatusPill,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { CategoryLabel, DocumentTypeIcon } from '@/components/shared/document-type-icon'
import { DownloadPdfButton, RequestDataGrid, RequestStatusPill } from '@/components/shared/request-parts'
import { formatBytes, formatDateTime, initialsOf, maskPhone, timeAgo } from '@/lib/decfast/format'
import { hasPermission, ROLE_LABELS } from '@/lib/decfast/permissions'
import {
  canViewRequest,
  currentAccount,
  issuedDocumentForRequest,
  typeOfRequest,
} from '@/lib/decfast/service'
import type { RequestDocument, RequestDocumentStatus } from '@/lib/decfast/types'
import {
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_STATUS_TONES,
  RETRIEVAL_LABELS,
  STATUS_META,
  WORKFLOW_ACTIONS,
  allowedActionsFor,
  type WorkflowActionDef,
  type WorkflowActionId,
} from '@/lib/decfast/workflow'

const ACTION_BUTTON: Record<WorkflowActionDef['tone'], string> = {
  primary: primaryButtonClass,
  neutral: secondaryButtonClass,
  danger:
    'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-red-600 bg-[var(--surface)] px-5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-400 dark:text-red-300',
}

const DOCUMENT_REVIEW_ACTIONS: { status: RequestDocumentStatus; label: string; className: string }[] = [
  {
    status: 'verified',
    label: 'Marquer vérifiée',
    className:
      'border border-[var(--brand)] bg-[var(--brand)] text-white hover:bg-[var(--brand-deep)] focus-visible:ring-[var(--brand)]',
  },
  {
    status: 'to_replace',
    label: 'À remplacer',
    className:
      'border border-amber-500/50 bg-[var(--surface)] text-amber-800 hover:bg-amber-500/10 focus-visible:ring-amber-500 dark:text-amber-200',
  },
  {
    status: 'non_compliant',
    label: 'Non conforme',
    className:
      'border border-red-500/50 bg-[var(--surface)] text-red-700 hover:bg-red-500/10 focus-visible:ring-red-500 dark:text-red-300',
  },
]

export function AdminRequestDetailView({ requestId }: { requestId: string }) {
  const {
    state,
    session,
    transitionRequest,
    addStaffComment,
    reviewRequestDocument,
    revokeIssuedDocument,
  } = useApp()

  const [pendingAction, setPendingAction] = useState<WorkflowActionId | null>(null)
  const [actionComment, setActionComment] = useState('')
  const [actionVisibility, setActionVisibility] = useState<'citizen' | 'internal'>('citizen')
  const [actionError, setActionError] = useState('')
  const [actionBusy, setActionBusy] = useState(false)

  const [docNotes, setDocNotes] = useState<Record<string, string>>({})
  const [docBusy, setDocBusy] = useState<string | null>(null)

  const [commentBody, setCommentBody] = useState('')
  const [commentVisibility, setCommentVisibility] = useState<'internal' | 'citizen'>('internal')
  const [commentError, setCommentError] = useState('')
  const [commentBusy, setCommentBusy] = useState(false)

  const [revokeOpen, setRevokeOpen] = useState(false)
  const [revokeReason, setRevokeReason] = useState('')
  const [revokeError, setRevokeError] = useState('')
  const [revokeBusy, setRevokeBusy] = useState(false)

  const [copied, setCopied] = useState(false)

  const request = state?.requests.find((item) => item.id === requestId)
  const type = useMemo(() => (state && request ? typeOfRequest(state, request) : undefined), [state, request])

  if (!state || !session) return <PageLoading label="Chargement du dossier" />

  if (!request || !canViewRequest(state, session, request)) {
    return (
      <Panel className="p-6">
        <EmptyState
          icon={<HugeiconsIcon icon={File01Icon} className="size-5" />}
          title="Demande introuvable"
          description="Cette demande n’existe pas ou votre rôle ne permet pas d’y accéder."
        >
          <Link href="/admin/demandes" className={primaryButtonClass}>
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
            Retour à la file
          </Link>
        </EmptyState>
      </Panel>
    )
  }

  const account = currentAccount(state, session)
  const role = account?.role ?? session.role
  const citizen = state.accounts.find((item) => item.id === request.citizenId)
  const agent = request.assignedAgentId ? state.accounts.find((item) => item.id === request.assignedAgentId) : undefined
  const issued = issuedDocumentForRequest(state, request.id)
  const actions = allowedActionsFor(request.status)
  const actionDef = pendingAction ? WORKFLOW_ACTIONS[pendingAction] : null
  const canVerifyDocs = hasPermission(role, 'documents.verify')
  const canComment = hasPermission(role, 'requests.comment')
  const canRevoke = hasPermission(role, 'documents.revoke')
  const lastCitizenReason = request.comments.filter((comment) => comment.visibility === 'citizen').slice(-1)[0]
  const flaggedDocuments = request.documents.filter(
    (document) => document.status === 'to_replace' || document.status === 'non_compliant',
  )
  const documentReady = Boolean(issued && !issued.revokedAt && (request.status === 'available' || request.status === 'completed'))

  const openAction = (actionId: WorkflowActionId) => {
    setPendingAction(actionId)
    setActionComment('')
    setActionVisibility('citizen')
    setActionError('')
  }

  const closeAction = () => {
    if (actionBusy) return
    setPendingAction(null)
    setActionComment('')
    setActionError('')
  }

  const confirmAction = async () => {
    if (!pendingAction || !actionDef) throw new Error('Action indisponible.')
    setActionError('')
    if (actionDef.requiresComment && actionComment.trim().length < 4) {
      const message = 'Un motif clair est obligatoire (4 caractères minimum).'
      setActionError(message)
      throw new Error(message)
    }
    setActionBusy(true)
    const result = await transitionRequest(request.id, {
      actionId: pendingAction,
      comment: actionComment,
      commentVisibility: actionDef.requiresComment ? 'citizen' : actionVisibility,
    })
    setActionBusy(false)
    if (!result.ok) {
      setActionError(result.error)
      throw new Error(result.error)
    }
    toast.success(actionDef.successMessage, {
      description: result.value.issuedDocument
        ? `Document ${result.value.issuedDocument.documentReference} généré : le citoyen peut le télécharger et le vérifier.`
        : `Demande ${request.reference} mise à jour.`,
    })
    setPendingAction(null)
    setActionComment('')
    return result
  }

  const reviewDocument = async (document: RequestDocument, status: RequestDocumentStatus) => {
    setDocBusy(`${document.id}:${status}`)
    const result = await reviewRequestDocument(request.id, {
      documentId: document.id,
      status,
      note: docNotes[document.id] ?? document.reviewNote ?? '',
    })
    setDocBusy(null)
    if (!result.ok) {
      toast.error('Vérification non enregistrée', { description: result.error })
      return
    }
    toast.success('Pièce mise à jour', {
      description: `« ${document.requirementLabel} » est désormais « ${DOCUMENT_STATUS_LABELS[status]} ».`,
    })
  }

  const submitComment = async (event: FormEvent) => {
    event.preventDefault()
    setCommentError('')
    if (commentBody.trim().length < 3) {
      setCommentError('Le commentaire contient au moins 3 caractères.')
      return
    }
    setCommentBusy(true)
    const result = await addStaffComment(request.id, { body: commentBody, visibility: commentVisibility })
    setCommentBusy(false)
    if (!result.ok) {
      setCommentError(result.error)
      return
    }
    setCommentBody('')
    toast.success(commentVisibility === 'citizen' ? 'Observation transmise au citoyen' : 'Note interne enregistrée', {
      description: commentVisibility === 'citizen' ? 'Le citoyen sera notifié de cette observation.' : 'Cette note reste réservée aux agents.',
    })
  }

  const confirmRevoke = async () => {
    if (!issued) return
    setRevokeError('')
    if (revokeReason.trim().length < 4) {
      setRevokeError('Un motif clair est obligatoire (4 caractères minimum).')
      return
    }
    setRevokeBusy(true)
    const result = await revokeIssuedDocument(issued.id, revokeReason)
    setRevokeBusy(false)
    if (!result.ok) {
      setRevokeError(result.error)
      return
    }
    setRevokeOpen(false)
    setRevokeReason('')
    toast.success('Document de démonstration révoqué', {
      description: `${issued.documentReference} n’est plus téléchargeable et la vérification publique indique « révoqué ».`,
    })
  }

  const copyReference = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
      toast(`${label} copié`, { description: value })
    } catch {
      toast.error('Copie impossible', { description: 'Sélectionnez la valeur manuellement.' })
    }
  }

  const visibilityOptions: GlassTabOption<'internal' | 'citizen'>[] = [
    { value: 'internal', label: 'Note interne' },
    { value: 'citizen', label: 'Visible du citoyen' },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/demandes"
          className="inline-flex items-center gap-1.5 rounded-full text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
          File de traitement
        </Link>
        <span className="text-[12px] text-[var(--faint)]">Dernière mise à jour {timeAgo(request.updatedAt)}</span>
      </div>

      <Panel className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
              <DocumentTypeIcon icon={type?.icon ?? 'diploma'} className="size-6" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold tracking-[0.14em] text-[var(--brand-ink)] uppercase">Dossier de traitement</span>
                {type ? <CategoryLabel>{type.category}</CategoryLabel> : null}
              </div>
              <h1 className="mt-1 text-[24px] leading-tight font-semibold tracking-[-0.03em] sm:text-[28px]">
                {type?.name ?? 'Document'}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                <RequestStatusPill status={request.status} />
                <button
                  type="button"
                  onClick={() => void copyReference(request.reference, 'Référence de demande')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--soft)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                  title="Copier la référence de demande"
                >
                  <span className="font-mono tabular-nums">{request.reference}</span>
                  <HugeiconsIcon icon={copied ? CheckmarkCircle02Icon : Copy01Icon} className="size-3.5 text-[var(--brand-ink)]" />
                </button>
              </div>
            </div>
          </div>
          <dl className="grid shrink-0 grid-cols-2 gap-2 text-[12px] sm:grid-cols-3 lg:max-w-[460px]">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-2">
              <dt className="text-[var(--muted)]">Soumise le</dt>
              <dd className="mt-0.5 font-semibold">{formatDateTime(request.submittedAt)}</dd>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-2">
              <dt className="text-[var(--muted)]">Récupération</dt>
              <dd className="mt-0.5 font-semibold">{RETRIEVAL_LABELS[request.retrievalMethod]}</dd>
            </div>
            <div className="col-span-2 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-2 sm:col-span-1">
              <dt className="text-[var(--muted)]">Agent référent</dt>
              <dd className="mt-0.5 font-semibold">{agent ? `${agent.firstName} ${agent.lastName}` : 'Non assigné'}</dd>
            </div>
          </dl>
        </div>
      </Panel>

      {request.status === 'additional_info_required' ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3.5 text-[13px] leading-relaxed text-amber-900 dark:text-amber-100">
          <HugeiconsIcon icon={Clock01Icon} className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Complément demandé au citoyen : le dossier est suspendu en attente de sa réponse.</p>
            <p className="mt-0.5">
              {lastCitizenReason ? `Dernier motif transmis : ${lastCitizenReason.body}` : 'Aucun motif n’a encore été consigné.'}
            </p>
          </div>
        </div>
      ) : null}

      {flaggedDocuments.length > 0 && request.status !== 'rejected' && request.status !== 'completed' ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3.5 text-[13px] leading-relaxed text-amber-900 dark:text-amber-100">
          <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">
              {flaggedDocuments.length} pièce{flaggedDocuments.length > 1 ? 's' : ''} signalée{flaggedDocuments.length > 1 ? 's' : ''} à remplacer ou non conforme
              {flaggedDocuments.length > 1 ? 's' : ''}.
            </p>
            <p className="mt-0.5">
              Utilisez « Demander un complément » pour expliquer au citoyen quelles pièces transmettre à nouveau.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.75fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel className="p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Informations transmises par le citoyen</h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
              Comparez ces informations fictives aux pièces justificatives avant d’accepter ou de rejeter la demande.
            </p>
            {type ? (
              <div className="mt-4">
                <RequestDataGrid type={type} data={request.submittedData} />
              </div>
            ) : (
              <p className="mt-3 text-[13px] text-[var(--muted)]">Type de document introuvable dans le catalogue.</p>
            )}
          </Panel>

          <Panel className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Vérification des pièces justificatives</h2>
                <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
                  {canVerifyDocs
                    ? 'Marquez chaque pièce comme vérifiée, à remplacer ou non conforme. L’observation est visible par le citoyen.'
                    : 'Votre rôle ne permet pas de vérifier les pièces.'}
                </p>
              </div>
              <span className="rounded-full bg-[var(--soft-strong)] px-3 py-1 text-[12px] font-semibold text-[var(--muted)] tabular-nums">
                {request.documents.length} pièce{request.documents.length > 1 ? 's' : ''}
              </span>
            </div>

            <ul className="mt-4 flex flex-col gap-3">
              {request.documents.map((document) => {
                const noteValue = docNotes[document.id] ?? document.reviewNote ?? ''
                return (
                  <li key={document.id} className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                          <HugeiconsIcon icon={Attachment01Icon} className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13.5px] font-semibold">{document.originalFilename}</p>
                          <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                            {document.requirementLabel} · {formatBytes(document.fileSize)} · {document.mimeType}
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-[var(--faint)]">Transmise le {formatDateTime(document.uploadedAt)}</p>
                        </div>
                      </div>
                      <StatusPill tone={DOCUMENT_STATUS_TONES[document.status] ?? 'neutral'}>
                        {DOCUMENT_STATUS_LABELS[document.status] ?? document.status}
                      </StatusPill>
                    </div>

                    {document.reviewNote && !docNotes[document.id] ? (
                      <p className="mt-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[12px] leading-relaxed text-[var(--ink)]">
                        Observation enregistrée : {document.reviewNote}
                      </p>
                    ) : null}

                    {canVerifyDocs ? (
                      <div className="mt-3">
                        <label htmlFor={`review-note-${document.id}`} className="mb-1.5 block text-[12px] font-semibold text-[var(--ink)]">
                          Observation sur cette pièce (facultative)
                        </label>
                        <textarea
                          id={`review-note-${document.id}`}
                          rows={2}
                          value={noteValue}
                          onChange={(event) => setDocNotes((current) => ({ ...current, [document.id]: event.target.value }))}
                          placeholder="Ex. : document lisible et cohérent avec la demande."
                          className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-[12.5px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                        />
                        <div className="mt-2 flex flex-wrap gap-2">
                          {DOCUMENT_REVIEW_ACTIONS.map((item) => {
                            const busy = docBusy === `${document.id}:${item.status}`
                            const current = document.status === item.status
                            return (
                              <button
                                key={item.status}
                                type="button"
                                disabled={docBusy !== null || current}
                                onClick={() => void reviewDocument(document, item.status)}
                                className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--soft)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55 ${item.className}`}
                              >
                                {busy ? 'Enregistrement…' : current ? `${item.label} (actuel)` : item.label}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
              <HugeiconsIcon icon={Message01Icon} className="size-4 text-[var(--brand-ink)]" />
              Échanges et notes
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
              Les observations « visibles du citoyen » alimentent son dossier et déclenchent une notification. Les notes
              internes restent réservées au back-office.
            </p>

            {request.comments.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-[var(--line-strong)] px-4 py-4 text-center text-[12.5px] text-[var(--muted)]">
                Aucune observation ni note interne pour cette demande.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-2.5">
                {request.comments
                  .slice()
                  .reverse()
                  .map((comment) => (
                    <li
                      key={comment.id}
                      className={`rounded-2xl border px-4 py-3 ${
                        comment.visibility === 'internal'
                          ? 'border-[var(--line)] bg-[var(--soft)]'
                          : 'border-[var(--brand-soft)] bg-[var(--brand-soft)]/55'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[12.5px] font-semibold text-[var(--ink)]">
                          {comment.authorName}
                          <span className="ml-1.5 font-normal text-[var(--muted)]">· {ROLE_LABELS[comment.authorRole]}</span>
                        </p>
                        <span className="flex items-center gap-2">
                          <StatusPill tone={comment.visibility === 'citizen' ? 'accent' : 'muted'} dot={false}>
                            {comment.visibility === 'citizen' ? 'Visible du citoyen' : 'Note interne'}
                          </StatusPill>
                          <span className="text-[11px] text-[var(--faint)]">{formatDateTime(comment.createdAt)}</span>
                        </span>
                      </div>
                      <p className="mt-2 text-[13px] leading-relaxed whitespace-pre-line text-[var(--ink)]">{comment.body}</p>
                    </li>
                  ))}
              </ul>
            )}

            {canComment ? (
              <form onSubmit={(event) => void submitComment(event)} className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4">
                <label htmlFor="staff-comment" className="mb-2 block text-[12.5px] font-semibold text-[var(--ink)]">
                  Ajouter un commentaire
                </label>
                <textarea
                  id="staff-comment"
                  rows={3}
                  value={commentBody}
                  onChange={(event) => {
                    setCommentBody(event.target.value)
                    if (commentError) setCommentError('')
                  }}
                  placeholder="Observation, demande de précision ou note de suivi interne."
                  className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[13px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                />
                {commentError ? (
                  <p role="alert" className="mt-2 text-[12px] font-medium text-red-700 dark:text-red-300">
                    {commentError}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="mb-1.5 text-[11px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">Visibilité</p>
                    <div className="overflow-x-auto pb-1">
                      <GlassTabs
                        className="dec-tabs"
                        size="sm"
                        aria-label="Visibilité du commentaire"
                        options={visibilityOptions}
                        value={commentVisibility}
                        onValueChange={(value) => setCommentVisibility((value as 'internal' | 'citizen') ?? 'internal')}
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={commentBusy || commentBody.trim().length < 3} className={primaryButtonClass}>
                    <HugeiconsIcon icon={Note01Icon} className="size-4" />
                    {commentBusy ? 'Enregistrement' : 'Publier le commentaire'}
                  </button>
                </div>
              </form>
            ) : null}
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Historique du dossier</h2>
            <ol className="mt-4 flex flex-col">
              {request.history
                .slice()
                .reverse()
                .map((entry, index, list) => (
                  <li key={entry.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {index < list.length - 1 ? (
                      <span aria-hidden className="absolute top-7 bottom-0 left-[13px] w-px bg-[var(--line-strong)]" />
                    ) : null}
                    <span className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full bg-[var(--soft-strong)] text-[var(--brand-ink)]">
                      <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[13.5px] font-semibold">{STATUS_META[entry.toStatus].label}</p>
                        <span className="text-[11.5px] text-[var(--muted)]">{formatDateTime(entry.createdAt)}</span>
                      </div>
                      <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                        Par {entry.changedByName}
                        {entry.fromStatus ? ` · depuis « ${STATUS_META[entry.fromStatus].label} »` : ' · création de la demande'}
                      </p>
                      {entry.comment ? (
                        <p className="mt-2 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-2 text-[12.5px] leading-relaxed whitespace-pre-line">
                          {entry.comment}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
            </ol>
          </Panel>
        </div>

        <aside className="flex min-w-0 flex-col gap-5">
          <Panel className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
              <HugeiconsIcon icon={WorkflowSquare01Icon} className="size-4 text-[var(--brand-ink)]" />
              Actions de traitement
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
              Statut actuel : <span className="font-semibold text-[var(--ink)]">{STATUS_META[request.status].label}</span>.{' '}
              {STATUS_META[request.status].description}
            </p>

            {actions.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-[var(--line-strong)] px-4 py-3.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                {request.status === 'completed'
                  ? 'Le dossier est clôturé : aucune action de workflow n’est disponible. Le document de démonstration reste consultable.'
                  : 'La demande est rejetée : aucune action de workflow n’est disponible. Le citoyen peut déposer une nouvelle demande.'}
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-2.5">
                {actions.map((action) => (
                  <div key={action.id}>
                    <button
                      type="button"
                      onClick={() => openAction(action.id)}
                      className={`${ACTION_BUTTON[action.tone]} w-full`}
                    >
                      {action.label}
                    </button>
                    <p className="mt-1 px-1 text-[11.5px] leading-snug text-[var(--muted)]">{action.description}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 border-t border-[var(--line)] pt-3">
              <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-[var(--muted)]">
                <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-3.5 shrink-0 text-[var(--brand-ink)]" />
                Chaque transition est contrôlée par les règles de workflow et tracée dans le journal d’audit.
              </p>
            </div>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
              <HugeiconsIcon icon={QrCode01Icon} className="size-4 text-[var(--brand-ink)]" />
              Document de démonstration
            </h2>

            {!issued ? (
              <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Aucun document n’a encore été émis pour cette demande. L’action « Rendre disponible », depuis le statut
                « En préparation », génère la référence, le jeton de vérification et le PDF de démonstration.
              </p>
            ) : (
              <div className="mt-3">
                <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Référence du document</span>
                    <StatusPill tone={issued.revokedAt ? 'danger' : 'success'}>{issued.revokedAt ? 'Révoqué' : 'Actif'}</StatusPill>
                  </div>
                  <p className="mt-1.5 font-mono text-[13.5px] font-semibold break-all">{issued.documentReference}</p>
                  <p className="mt-2 text-[12px] text-[var(--muted)]">Émis le {formatDateTime(issued.issuedAt)}</p>
                  <div className="mt-3">
                    <p className="text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Jeton de vérification</p>
                    <div className="mt-1 flex items-center gap-2">
                      <code className="min-w-0 flex-1 truncate rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-[11.5px]">
                        {issued.verificationToken}
                      </code>
                      <button
                        type="button"
                        onClick={() => void copyReference(issued.verificationToken, 'Jeton de vérification')}
                        aria-label="Copier le jeton de vérification"
                        title="Copier le jeton"
                        className="grid size-8 shrink-0 place-items-center rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                      >
                        <HugeiconsIcon icon={Copy01Icon} className="size-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {issued.revokedAt ? (
                  <div className="mt-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-[12.5px] leading-relaxed text-red-900 dark:text-red-100">
                    <p className="flex items-center gap-2 font-semibold">
                      <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                      Document révoqué le {formatDateTime(issued.revokedAt)}
                    </p>
                    <p className="mt-1.5">Motif : {issued.revocationReason ?? 'non précisé'}.</p>
                    <p className="mt-1.5 opacity-80">Le téléchargement est désactivé et la vérification publique indique « révoqué ».</p>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-col gap-2">
                    {documentReady ? (
                      <DownloadPdfButton request={request} issued={issued} className="w-full" />
                    ) : (
                      <p className="rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-2.5 text-[12px] leading-relaxed text-[var(--muted)]">
                        Le document existe mais la demande n’est plus au statut « Disponible » ou « Terminée ».
                      </p>
                    )}
                    <Link
                      href={`/verification-document/${issued.verificationToken}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`${secondaryButtonClass} w-full`}
                    >
                      <HugeiconsIcon icon={QrCode01Icon} className="size-4" />
                      Page publique de vérification
                    </Link>
                    {canRevoke ? (
                      <button
                        type="button"
                        onClick={() => {
                          setRevokeOpen(true)
                          setRevokeReason('')
                          setRevokeError('')
                        }}
                        className={`${ACTION_BUTTON.danger} w-full`}
                      >
                        <HugeiconsIcon icon={SecurityCheckIcon} className="size-4" />
                        Révoquer le document
                      </button>
                    ) : null}
                  </div>
                )}
              </div>
            )}
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
              <HugeiconsIcon icon={UserIcon} className="size-4 text-[var(--brand-ink)]" />
              Citoyen demandeur
            </h2>
            {citizen ? (
              <div className="mt-3">
                <div className="flex items-center gap-3">
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[13px] font-bold text-[var(--brand-ink)]">
                    {initialsOf(citizen.firstName, citizen.lastName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold">
                      {citizen.firstName} {citizen.lastName}
                    </p>
                    <p className="text-[12px] text-[var(--muted)]">{ROLE_LABELS[citizen.role]} · compte fictif</p>
                  </div>
                </div>
                <dl className="mt-3 flex flex-col gap-2 text-[12.5px]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[var(--muted)]">NPI fictif</dt>
                    <dd className="font-mono font-semibold">{'npiDemo' in citizen ? citizen.npiDemo : 'Non renseigné'}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[var(--muted)]">E-mail fictif</dt>
                    <dd className="min-w-0 truncate font-medium">{citizen.email}</dd>
                  </div>
                  {citizen.role === 'citizen' ? (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[var(--muted)]">Téléphone masqué</dt>
                        <dd className="font-medium tabular-nums">{maskPhone(citizen.phoneMasked)}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-[var(--muted)]">Année de naissance fictive</dt>
                        <dd className="font-medium tabular-nums">{citizen.birthYearDemo}</dd>
                      </div>
                    </>
                  ) : null}
                </dl>
              </div>
            ) : (
              <p className="mt-3 text-[12.5px] text-[var(--muted)]">Compte citoyen introuvable dans les données locales.</p>
            )}
          </Panel>

          <Panel className="p-5">
            <InfoNote>
              Les informations affichées ici sont fictives et servent uniquement à la démonstration DEC Fast. Aucun
              document officiel n’est produit.
            </InfoNote>
          </Panel>
        </aside>
      </div>

      <GlassDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open) closeAction()
        }}
      >
        <GlassDialogContent>
          {actionDef ? (
            <>
              <GlassDialogIcon className={actionDef.tone === 'danger' ? 'bg-red-500/15 text-red-600 dark:text-red-300' : 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'}>
                <HugeiconsIcon icon={actionDef.tone === 'danger' ? AlertCircleIcon : ShieldCheckIcon} />
              </GlassDialogIcon>
              <GlassDialogTitle>{actionDef.label}</GlassDialogTitle>
              <GlassDialogDescription>
                {actionDef.description} Statut cible : {STATUS_META[actionDef.to].label}.
              </GlassDialogDescription>
              <div className="mt-2 flex flex-col gap-3">
                <div>
                  <label htmlFor="action-comment" className="mb-1.5 block px-1 text-[12.5px] font-semibold text-[var(--ink)]">
                    {actionDef.commentLabel ?? 'Commentaire'}
                    {actionDef.requiresComment ? (
                      <span className="ml-1 text-[var(--brand-ink)]">*</span>
                    ) : (
                      <span className="ml-1 font-normal text-[var(--muted)]">(facultatif)</span>
                    )}
                  </label>
                  <textarea
                    id="action-comment"
                    rows={4}
                    autoFocus
                    value={actionComment}
                    onChange={(event) => {
                      setActionComment(event.target.value)
                      if (actionError) setActionError('')
                    }}
                    placeholder={actionDef.commentPlaceholder}
                    aria-invalid={actionError ? true : undefined}
                    className="w-full rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                  />
                  <p className="mt-1.5 px-1 text-[11.5px] leading-relaxed text-[var(--muted)]">
                    {actionDef.requiresComment
                      ? 'Ce motif est obligatoire : il est transmis au citoyen dans le dossier et sa notification.'
                      : actionComment.trim()
                        ? 'Ce commentaire sera enregistré dans le dossier selon la visibilité choisie ci-dessous.'
                        : 'Sans commentaire, seule la transition de statut est enregistrée.'}
                  </p>
                </div>

                {!actionDef.requiresComment ? (
                  <div>
                    <p className="mb-1.5 px-1 text-[11px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
                      Visibilité du commentaire
                    </p>
                    <div className="overflow-x-auto pb-1">
                      <GlassTabs
                        className="dec-tabs"
                        size="sm"
                        aria-label="Visibilité du commentaire de transition"
                        options={visibilityOptions}
                        value={actionVisibility}
                        onValueChange={(value) => setActionVisibility((value as 'internal' | 'citizen') ?? 'citizen')}
                      />
                    </div>
                  </div>
                ) : null}

                {actionError ? (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed font-medium text-red-800 dark:text-red-200"
                  >
                    <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
                    {actionError}
                  </p>
                ) : null}
              </div>
              <GlassDialogFooter stack={false}>
                <GlassDialogClose type="button" variant="quiet" disabled={actionBusy} onClick={closeAction}>
                  Annuler
                </GlassDialogClose>
                <GlassActionButton
                  type="button"
                  size="md"
                  className={`dec-action ${actionDef.tone === 'danger' ? '!bg-red-600 !border-red-700 hover:!bg-red-700' : ''}`}
                  pendingLabel="Enregistrement"
                  successLabel="Action enregistrée"
                  errorLabel="Action refusée"
                  resetKey={`${pendingAction}-${actionDef.to}`}
                  onAction={confirmAction}
                >
                  Confirmer : {actionDef.label}
                </GlassActionButton>
              </GlassDialogFooter>
            </>
          ) : null}
        </GlassDialogContent>
      </GlassDialog>

      <GlassDialog
        open={revokeOpen}
        onOpenChange={(open) => {
          if (!open && !revokeBusy) setRevokeOpen(false)
        }}
      >
        <GlassDialogContent>
          <GlassDialogIcon className="bg-red-500/15 text-red-600 dark:text-red-300">
            <HugeiconsIcon icon={SecurityCheckIcon} />
          </GlassDialogIcon>
          <GlassDialogTitle>Révoquer le document de démonstration</GlassDialogTitle>
          <GlassDialogDescription>
            Le document {issued?.documentReference ?? ''} ne sera plus téléchargeable et la page publique de vérification
            indiquera « révoqué ». Le dossier et son historique restent conservés.
          </GlassDialogDescription>
          <div className="mt-2">
            <label htmlFor="revoke-reason" className="mb-1.5 block px-1 text-[12.5px] font-semibold text-[var(--ink)]">
              Motif de la révocation <span className="text-[var(--brand-ink)]">*</span>
            </label>
            <textarea
              id="revoke-reason"
              rows={3}
              value={revokeReason}
              onChange={(event) => {
                setRevokeReason(event.target.value)
                if (revokeError) setRevokeError('')
              }}
              placeholder="Ex. : erreur constatée dans les informations du document de démonstration."
              className="w-full rounded-2xl border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            />
            {revokeError ? (
              <p role="alert" className="mt-2 text-[12px] font-medium text-red-700 dark:text-red-300">
                {revokeError}
              </p>
            ) : null}
          </div>
          <GlassDialogFooter stack={false}>
            <GlassDialogClose
              type="button"
              variant="quiet"
              disabled={revokeBusy}
              onClick={() => {
                if (!revokeBusy) setRevokeOpen(false)
              }}
            >
              Annuler
            </GlassDialogClose>
            <button
              type="button"
              onClick={() => void confirmRevoke()}
              disabled={revokeBusy || revokeReason.trim().length < 4}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-red-700 bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {revokeBusy ? 'Révocation en cours' : 'Confirmer la révocation'}
            </button>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  )
}
