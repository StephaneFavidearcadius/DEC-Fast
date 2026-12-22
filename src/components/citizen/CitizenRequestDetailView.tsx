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
  FileUploadIcon,
  InformationCircleIcon,
  Message01Icon,
  QrCode01Icon,
  ShieldCheckIcon,
  Upload04Icon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { useEffect, useMemo, useState, type FormEvent } from 'react'

import { toast } from '@/components/liquid-glass/glass-toast'
import { EmptyState, InfoNote, PageLoading, Panel, StatusPill, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { CategoryLabel, DocumentTypeIcon } from '@/components/shared/document-type-icon'
import { CitizenProgress, DownloadPdfButton, RequestDataGrid, RequestStatusPill } from '@/components/shared/request-parts'
import { formatBytes, formatDateTime, fileExtension, timeAgo } from '@/lib/decfast/format'
import { ROLE_LABELS } from '@/lib/decfast/permissions'
import {
  canViewRequest,
  citizenVisibleComments,
  issuedDocumentForRequest,
  typeOfRequest,
} from '@/lib/decfast/service'
import type { RequiredDocumentDef } from '@/lib/decfast/types'
import {
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_STATUS_TONES,
  RETRIEVAL_LABELS,
  STATUS_META,
} from '@/lib/decfast/workflow'

type PickedFile = { originalFilename: string; fileSize: number; mimeType: string }

export function CitizenRequestDetailView({ requestId }: { requestId: string }) {
  const { state, session, addRequestFiles } = useApp()
  const [picked, setPicked] = useState<Record<string, PickedFile>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [copied, setCopied] = useState(false)

  const request = state?.requests.find((item) => item.id === requestId)
  const type = useMemo(() => (state && request ? typeOfRequest(state, request) : undefined), [state, request])

  useEffect(() => {
    setPicked({})
    setErrors({})
    setFormError('')
  }, [requestId])

  if (!state) return <PageLoading label="Chargement du dossier" />

  if (!request || !canViewRequest(state, session, request)) {
    return (
      <Panel className="p-6">
        <EmptyState
          icon={<HugeiconsIcon icon={File01Icon} className="size-5" />}
          title="Demande introuvable"
          description="Cette demande n’existe pas ou n’est pas rattachée à votre compte citoyen de démonstration."
        >
          <Link href="/citoyen/demandes" className={primaryButtonClass}>
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
            Retour à mes demandes
          </Link>
        </EmptyState>
      </Panel>
    )
  }

  const issued = issuedDocumentForRequest(state, request.id)
  const comments = citizenVisibleComments(request)
  const meta = STATUS_META[request.status]
  const canAddFiles = request.status === 'submitted' || request.status === 'under_review' || request.status === 'additional_info_required'
  const lastCitizenReason = request.status === 'additional_info_required' || request.status === 'rejected' ? comments[comments.length - 1] : undefined
  const agent = request.assignedAgentId ? state.accounts.find((account) => account.id === request.assignedAgentId) : undefined
  const documentReady = Boolean(issued && !issued.revokedAt && (request.status === 'available' || request.status === 'completed'))

  const handleFile = (requirement: RequiredDocumentDef, file: File | undefined) => {
    if (!file) return
    const key = `files.${requirement.code}`
    const nextErrors = { ...errors }
    const ext = fileExtension(file.name)
    const maxBytes = state.settings.maxFileSizeMb * 1024 * 1024
    if (!state.settings.allowedExtensions.includes(ext) || !requirement.accept.includes(ext)) {
      nextErrors[key] = `Le format .${ext || '?'} n’est pas accepté pour « ${requirement.label} ». Formats acceptés : ${requirement.accept.join(', ')}.`
    } else if (file.size <= 0) {
      nextErrors[key] = 'Le fichier semble vide.'
    } else if (file.size > maxBytes) {
      nextErrors[key] = `Fichier trop volumineux : ${state.settings.maxFileSizeMb} Mo maximum.`
    } else {
      delete nextErrors[key]
    }
    setErrors(nextErrors)
    setFormError('')
    setPicked((current) => ({
      ...current,
      [requirement.code]: { originalFilename: file.name, fileSize: file.size, mimeType: file.type },
    }))
  }

  const submitFiles = async (event: FormEvent) => {
    event.preventDefault()
    if (!type) return
    setFormError('')
    const payload = type.requiredDocuments
      .filter((requirement) => picked[requirement.code])
      .map((requirement) => ({
        requirementCode: requirement.code,
        requirementLabel: requirement.label,
        ...picked[requirement.code],
      }))
    if (payload.length === 0) {
      setFormError('Choisissez au moins un fichier à transmettre.')
      return
    }
    setSubmitting(true)
    const result = await addRequestFiles(request.id, payload)
    setSubmitting(false)
    if (!result.ok) {
      setErrors(result.fieldErrors ?? {})
      setFormError(result.error)
      return
    }
    setPicked({})
    setErrors({})
    toast.success('Pièces transmises', {
      description: 'Les pièces choisies ont remplacé les précédentes pour les emplacements concernés.',
    })
  }

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(request.reference)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
      toast('Référence copiée', { description: request.reference })
    } catch {
      toast.error('Copie impossible', { description: 'Sélectionnez la référence manuellement.' })
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/citoyen/demandes"
          className="inline-flex items-center gap-1.5 rounded-full text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
          Mes demandes
        </Link>
        <span className="text-[12px] text-[var(--faint)]">Dernière mise à jour {timeAgo(request.updatedAt)}</span>
      </div>

      <Panel className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
              <DocumentTypeIcon icon={type?.icon ?? 'diploma'} className="size-6" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold tracking-[0.14em] text-[var(--brand-ink)] uppercase">
                  Dossier citoyen
                </span>
                {type ? <CategoryLabel>{type.category}</CategoryLabel> : null}
              </div>
              <h1 className="mt-1 text-[24px] leading-tight font-semibold tracking-[-0.03em] sm:text-[28px]">
                {type?.name ?? 'Document'}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                <RequestStatusPill status={request.status} />
                <button
                  type="button"
                  onClick={() => void copyReference()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--soft)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                  title="Copier la référence"
                >
                  <span className="font-mono tabular-nums">{request.reference}</span>
                  <HugeiconsIcon icon={copied ? CheckmarkCircle02Icon : Copy01Icon} className="size-3.5 text-[var(--brand-ink)]" />
                </button>
              </div>
            </div>
          </div>
          {documentReady && issued ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <DownloadPdfButton request={request} issued={issued} />
            </div>
          ) : null}
        </div>

        <p className="mt-4 max-w-3xl text-[13.5px] leading-relaxed text-[var(--muted)]">{meta.description}</p>
      </Panel>

      {request.status === 'additional_info_required' ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-3.5 text-[13px] leading-relaxed text-amber-900 dark:text-amber-100">
          <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Un complément est attendu pour poursuivre le traitement.</p>
            <p className="mt-0.5">
              {lastCitizenReason
                ? lastCitizenReason.body
                : 'Consultez les observations ci-dessous et transmettez les pièces demandées.'}
            </p>
          </div>
        </div>
      ) : null}

      {request.status === 'rejected' ? (
        <div className="flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3.5 text-[13px] leading-relaxed text-red-900 dark:text-red-100">
          <HugeiconsIcon icon={Cancel01Icon} className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Cette demande a été rejetée.</p>
            <p className="mt-0.5">
              Motif communiqué : {lastCitizenReason ? lastCitizenReason.body : 'aucun motif n’a été consigné.'}
            </p>
            <p className="mt-1 text-[12px] opacity-80">
              Le rejet est définitif dans ce scénario de démonstration. Vous pouvez déposer une nouvelle demande.
            </p>
          </div>
        </div>
      ) : null}

      {request.status !== 'rejected' ? (
        <Panel className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Avancement de la demande</h2>
            <span className="text-[12px] text-[var(--muted)]">Étape {meta.step ?? 0} sur 6</span>
          </div>
          <div className="mt-4">
            <CitizenProgress status={request.status} />
          </div>
        </Panel>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.75fr)]">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel className="p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Informations transmises</h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
              Ces informations fictives sont celles qui figurent sur le PDF de démonstration.
            </p>
            {type ? (
              <div className="mt-4">
                <RequestDataGrid type={type} data={request.submittedData} />
              </div>
            ) : null}
            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                <dt className="text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Soumise le</dt>
                <dd className="mt-1 text-[13px] font-medium">{formatDateTime(request.submittedAt)}</dd>
              </div>
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                <dt className="text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Récupération</dt>
                <dd className="mt-1 text-[13px] font-medium">{RETRIEVAL_LABELS[request.retrievalMethod]}</dd>
              </div>
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3">
                <dt className="text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Agent référent</dt>
                <dd className="mt-1 text-[13px] font-medium">
                  {agent ? `${agent.firstName} ${agent.lastName}` : 'Non assigné'}
                </dd>
              </div>
            </dl>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Pièces justificatives</h2>
              <span className="text-[12px] text-[var(--muted)]">
                {request.documents.length} pièce{request.documents.length > 1 ? 's' : ''} au dossier
              </span>
            </div>
            <ul className="mt-4 flex flex-col gap-2.5">
              {request.documents.map((document) => (
                <li
                  key={document.id}
                  className="flex flex-col gap-2 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                      <HugeiconsIcon icon={Attachment01Icon} className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold">{document.originalFilename}</p>
                      <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                        {document.requirementLabel} · {formatBytes(document.fileSize)} · transmise {formatDateTime(document.uploadedAt)}
                      </p>
                      {document.reviewNote ? (
                        <p className="mt-1.5 rounded-lg bg-[var(--surface)] px-2.5 py-1.5 text-[12px] leading-relaxed text-[var(--ink)] ring-1 ring-[var(--line)]">
                          Observation : {document.reviewNote}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <StatusPill tone={DOCUMENT_STATUS_TONES[document.status] ?? 'neutral'}>
                    {DOCUMENT_STATUS_LABELS[document.status] ?? document.status}
                  </StatusPill>
                </li>
              ))}
            </ul>

            {canAddFiles && type ? (
              <form onSubmit={(event) => void submitFiles(event)} className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
                <h3 className="text-[14px] font-semibold tracking-[-0.01em]">Ajouter ou remplacer une pièce</h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
                  La demande est encore modifiable. Choisissez un nouveau fichier pour l’emplacement concerné : il
                  remplacera la pièce existante. Formats : {state.settings.allowedExtensions.map((extension) => `.${extension}`).join(', ')} ·{' '}
                  {state.settings.maxFileSizeMb} Mo maximum.
                </p>
                {formError ? (
                  <p role="alert" className="mt-3 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-[12.5px] font-medium text-red-800 dark:text-red-200">
                    {formError}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-col gap-2.5">
                  {type.requiredDocuments.map((requirement) => {
                    const existing = request.documents.find((document) => document.requirementCode === requirement.code)
                    const file = picked[requirement.code]
                    const error = errors[`files.${requirement.code}`]
                    return (
                      <div key={requirement.code} className="rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3.5 py-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[12.5px] font-semibold">
                              {requirement.label}
                              {requirement.required ? (
                                <span className="ml-1.5 text-[11px] font-medium text-[var(--brand-ink)]">Obligatoire</span>
                              ) : (
                                <span className="ml-1.5 text-[11px] font-medium text-[var(--muted)]">Optionnel</span>
                              )}
                            </p>
                            <p className="mt-0.5 truncate text-[11.5px] text-[var(--muted)]">
                              Actuelle : {existing ? existing.originalFilename : 'aucune pièce'}
                            </p>
                          </div>
                          <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-within:ring-2 focus-within:ring-[var(--brand)] focus-within:outline-none">
                            <HugeiconsIcon icon={file ? Upload04Icon : FileUploadIcon} className="size-3.5" />
                            {file ? 'Remplacer' : 'Choisir un fichier'}
                            <input
                              type="file"
                              className="sr-only"
                              accept={requirement.accept.map((extension) => `.${extension}`).join(',')}
                              aria-label={`Nouveau fichier pour ${requirement.label}`}
                              onChange={(event) => {
                                handleFile(requirement, event.target.files?.[0])
                                event.target.value = ''
                              }}
                            />
                          </label>
                        </div>
                        {file ? (
                          <p className="mt-2 flex items-center gap-2 text-[12px] text-[var(--ink)]">
                            <HugeiconsIcon icon={Attachment01Icon} className="size-3.5 text-[var(--brand-ink)]" />
                            <span className="truncate font-medium">{file.originalFilename}</span>
                            <span className="text-[var(--muted)]">({formatBytes(file.fileSize)})</span>
                            <button
                              type="button"
                              onClick={() =>
                                setPicked((current) => {
                                  const next = { ...current }
                                  delete next[requirement.code]
                                  return next
                                })
                              }
                              className="ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold text-red-700 hover:bg-red-500/10 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none dark:text-red-300"
                            >
                              <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" />
                              Annuler
                            </button>
                          </p>
                        ) : null}
                        {error ? (
                          <p role="alert" className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">
                            {error}
                          </p>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
                <button
                  type="submit"
                  disabled={submitting || Object.keys(picked).length === 0}
                  className={`${primaryButtonClass} mt-4`}
                >
                  <HugeiconsIcon icon={Upload04Icon} className="size-4" />
                  {submitting ? 'Transmission en cours' : 'Transmettre les pièces choisies'}
                </button>
              </form>
            ) : null}
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Historique du dossier</h2>
            <ol className="mt-4 flex flex-col">
              {request.history
                .slice()
                .reverse()
                .map((entry, index, list) => {
                  const entryMeta = STATUS_META[entry.toStatus]
                  return (
                    <li key={entry.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                      {index < list.length - 1 ? (
                        <span aria-hidden className="absolute top-7 bottom-0 left-[13px] w-px bg-[var(--line-strong)]" />
                      ) : null}
                      <span className="relative z-10 grid size-7 shrink-0 place-items-center rounded-full bg-[var(--soft-strong)] text-[var(--brand-ink)]">
                        <HugeiconsIcon icon={index === 0 ? Clock01Icon : CheckmarkCircle02Icon} className="size-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[13.5px] font-semibold text-[var(--ink)]">{entryMeta.label}</p>
                          <span className="text-[11.5px] text-[var(--muted)]">{formatDateTime(entry.createdAt)}</span>
                        </div>
                        <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                          {entry.changedBy === request.citizenId ? 'Vous' : entry.changedByName}
                          {entry.fromStatus ? ` · depuis « ${STATUS_META[entry.fromStatus].label} »` : ' · demande créée'}
                        </p>
                        {entry.comment ? (
                          <p className="mt-2 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-2 text-[12.5px] leading-relaxed text-[var(--ink)]">
                            {entry.comment}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  )
                })}
            </ol>
          </Panel>
        </div>

        <aside className="flex min-w-0 flex-col gap-5">
          <Panel className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
              <HugeiconsIcon icon={QrCode01Icon} className="size-4 text-[var(--brand-ink)]" />
              Document de démonstration
            </h2>

            {documentReady && issued ? (
              <div className="mt-3">
                <div className="rounded-2xl border border-[var(--brand-soft)] bg-[var(--brand-soft)] p-4">
                  <p className="flex items-center gap-2 text-[12.5px] font-semibold text-[var(--brand-ink)]">
                    <HugeiconsIcon icon={ShieldCheckIcon} className="size-4" />
                    PDF disponible au téléchargement
                  </p>
                  <p className="mt-2 text-[12px] text-[var(--muted)]">Référence du document</p>
                  <p className="font-mono text-[13.5px] font-semibold break-all text-[var(--ink)]">{issued.documentReference}</p>
                  <p className="mt-2 text-[12px] text-[var(--muted)]">Émis le {formatDateTime(issued.issuedAt)}</p>
                </div>
                <div className="mt-3 flex flex-col gap-2">
                  <DownloadPdfButton request={request} issued={issued} />
                  <Link
                    href={`/verification-document/${issued.verificationToken}`}
                    className={`${secondaryButtonClass} w-full`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <HugeiconsIcon icon={QrCode01Icon} className="size-4" />
                    Ouvrir la page de vérification
                  </Link>
                </div>
                <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-[var(--muted)]">
                  <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-4 shrink-0 text-[var(--brand-ink)]" />
                  Le PDF porte la mention « DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE » et un QR code vers la page
                  publique de vérification, sans aucune donnée personnelle.
                </p>
              </div>
            ) : null}

            {issued?.revokedAt ? (
              <div className="mt-3 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-[12.5px] leading-relaxed text-red-900 dark:text-red-100">
                <p className="flex items-center gap-2 font-semibold">
                  <HugeiconsIcon icon={AlertCircleIcon} className="size-4" />
                  Document révoqué
                </p>
                <p className="mt-1.5">
                  Le document {issued.documentReference} a été révoqué le {formatDateTime(issued.revokedAt)}. Motif :{' '}
                  {issued.revocationReason ?? 'non précisé'}.
                </p>
                <p className="mt-1.5 opacity-80">Le téléchargement est désactivé et la vérification publique indique « révoqué ».</p>
              </div>
            ) : null}

            {!issued && request.status !== 'rejected' ? (
              <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Aucun document n’est encore disponible. Un PDF de démonstration sera généré lorsque l’agent passera le
                dossier au statut « Disponible ».
              </p>
            ) : null}

            {!issued && request.status === 'rejected' ? (
              <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Aucun document ne sera délivré pour cette demande rejetée.
              </p>
            ) : null}

            {issued && !issued.revokedAt && !documentReady ? (
              <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Document émis le {formatDateTime(issued.issuedAt)}.
              </p>
            ) : null}
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
              <HugeiconsIcon icon={Message01Icon} className="size-4 text-[var(--brand-ink)]" />
              Observations du service
            </h2>
            {comments.length === 0 ? (
              <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Aucune observation n’a été adressée par le service pour le moment.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-3">
                {comments
                  .slice()
                  .reverse()
                  .map((comment) => (
                    <li key={comment.id} className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3">
                      <p className="text-[12px] font-semibold text-[var(--ink)]">
                        {comment.authorName}
                        <span className="ml-1.5 font-normal text-[var(--muted)]">
                          · {ROLE_LABELS[comment.authorRole]} · {formatDateTime(comment.createdAt)}
                        </span>
                      </p>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--ink)] whitespace-pre-line">{comment.body}</p>
                    </li>
                  ))}
              </ul>
            )}
          </Panel>

          <Panel className="p-5">
            <InfoNote>
              Cette démonstration n’envoie aucun SMS, ne traite aucun paiement réel et ne produit aucun document officiel.
            </InfoNote>
          </Panel>
        </aside>
      </div>
    </div>
  )
}
