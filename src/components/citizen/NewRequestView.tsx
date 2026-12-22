'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Attachment01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  FileUploadIcon,
  InformationCircleIcon,
  Upload04Icon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

import { GlassActionButton } from '@/components/liquid-glass'
import { GlassSelect, type GlassSelectOption } from '@/components/liquid-glass/glass-select'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { toast } from '@/components/liquid-glass/glass-toast'
import { InfoNote, PageLead, PageLoading, Panel, linkClass, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { CategoryLabel, DocumentTypeIcon } from '@/components/shared/document-type-icon'
import { RequestDataGrid } from '@/components/shared/request-parts'
import { formatBytes, fileExtension, formatDateTime } from '@/lib/decfast/format'
import { CITIZEN_DRAFT_KEY } from '@/lib/decfast/seed'
import { consumeIntendedType } from '@/lib/decfast/navigation'
import type { DocumentType, FormField, RequiredDocumentDef, RetrievalMethod } from '@/lib/decfast/types'
import { validateFilesForType, validateSubmittedData } from '@/lib/decfast/validation'
import { RETRIEVAL_DESCRIPTIONS, RETRIEVAL_LABELS } from '@/lib/decfast/workflow'

type Step = 1 | 2 | 3 | 4

type PickedFile = {
  originalFilename: string
  fileSize: number
  mimeType: string
}

type DraftShape = {
  typeId?: string
  data?: Record<string, string>
  retrieval?: RetrievalMethod
  files?: Record<string, PickedFile>
  step?: Step
}

const STEPS: { step: Step; label: string; hint: string }[] = [
  { step: 1, label: 'Document', hint: 'Choisir le type de document fictif' },
  { step: 2, label: 'Informations', hint: 'Renseigner le formulaire' },
  { step: 3, label: 'Pièces', hint: 'Joindre les justificatifs de démonstration' },
  { step: 4, label: 'Vérification', hint: 'Relire et soumettre la demande' },
]

function readDraft(): DraftShape | null {
  try {
    const raw = window.localStorage.getItem(CITIZEN_DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as DraftShape
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

export function NewRequestView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { state, createRequest } = useApp()
  const [step, setStep] = useState<Step>(1)
  const [typeId, setTypeId] = useState('')
  const [data, setData] = useState<Record<string, string>>({})
  const [retrieval, setRetrieval] = useState<RetrievalMethod>('digital')
  const [files, setFiles] = useState<Record<string, PickedFile>>({})
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [draftRestored, setDraftRestored] = useState(false)
  const [savedAt, setSavedAt] = useState<string | null>(null)
  const initialised = useRef(false)
  const submitted = useRef(false)

  const activeTypes = useMemo(
    () => (state ? state.documentTypes.filter((item) => item.isActive) : []),
    [state],
  )
  const type = useMemo(
    () => (state ? state.documentTypes.find((item) => item.id === typeId) : undefined),
    [state, typeId],
  )

  useEffect(() => {
    if (!state || initialised.current) return
    initialised.current = true

    const intended = searchParams.get('type') ?? consumeIntendedType()
    const intendedType = intended
      ? state.documentTypes.find((item) => item.isActive && item.code === intended.toUpperCase())
      : undefined

    const draft = readDraft()
    if (draft) {
      const draftType = draft.typeId ? state.documentTypes.find((item) => item.id === draft.typeId && item.isActive) : undefined
      const compatible = draftType && (!intendedType || intendedType.id === draftType.id)
      if (compatible) {
        setTypeId(draftType.id)
        setData(draft.data && typeof draft.data === 'object' ? draft.data : {})
        setRetrieval(draft.retrieval === 'physical_delivery' || draft.retrieval === 'physical_pickup' ? draft.retrieval : 'digital')
        setFiles(draft.files && typeof draft.files === 'object' ? draft.files : {})
        const restoredStep = draft.step && draft.step >= 1 && draft.step <= 4 ? draft.step : 2
        setStep(draftType && restoredStep >= 2 ? restoredStep : 1)
        setDraftRestored(true)
      }
    }

    if (intendedType) {
      setTypeId(intendedType.id)
      setStep((current) => (current === 1 ? 2 : current))
    }
  }, [state, searchParams])

  useEffect(() => {
    if (!state || !typeId || !type || submitted.current) return
    const draft: DraftShape = { typeId, data, retrieval, files, step }
    try {
      window.localStorage.setItem(CITIZEN_DRAFT_KEY, JSON.stringify(draft))
      setSavedAt(new Date().toISOString())
    } catch {
      // Le brouillon local est optionnel.
    }
  }, [state, typeId, type, data, retrieval, files, step])

  if (!state) return <PageLoading label="Préparation du formulaire de demande" />

  const chooseType = (next: DocumentType) => {
    if (next.id === typeId) return
    setTypeId(next.id)
    setData({})
    setFiles({})
    setFieldErrors({})
    setFormError('')
    setRetrieval('digital')
    setDraftRestored(false)
  }

  const clearDraft = () => {
    try {
      window.localStorage.removeItem(CITIZEN_DRAFT_KEY)
    } catch {
      // Ignorer.
    }
    setDraftRestored(false)
    setSavedAt(null)
    setTypeId('')
    setData({})
    setFiles({})
    setFieldErrors({})
    setFormError('')
    setRetrieval('digital')
    setStep(1)
  }

  const filesPayload = () => {
    if (!type) return []
    return type.requiredDocuments
      .filter((requirement) => files[requirement.code])
      .map((requirement) => ({
        requirementCode: requirement.code,
        requirementLabel: requirement.label,
        originalFilename: files[requirement.code].originalFilename,
        mimeType: files[requirement.code].mimeType,
        fileSize: files[requirement.code].fileSize,
      }))
  }

  const goNext = () => {
    setFormError('')
    if (step === 1) {
      if (!type) {
        setFormError('Choisissez un type de document pour continuer.')
        return
      }
      setStep(2)
      return
    }
    if (step === 2) {
      if (!type) return
      const result = validateSubmittedData(type.formFields, data)
      setData(result.data)
      setFieldErrors(result.errors)
      if (Object.keys(result.errors).length > 0) {
        setFormError(`Corrigez ${Object.keys(result.errors).length} champ${Object.keys(result.errors).length > 1 ? 's' : ''} avant de continuer.`)
        return
      }
      if (!type.allowedRetrievalMethods.includes('digital')) {
        setRetrieval(type.allowedRetrievalMethods[0] ?? 'digital')
      }
      setStep(3)
      return
    }
    if (step === 3) {
      if (!type) return
      if (!type.allowedRetrievalMethods.includes('digital')) {
        setFormError('Ce type de document ne propose pas le téléchargement numérique, seul mode opérationnel dans ce MVP.')
        return
      }
      setRetrieval('digital')
      const errors = validateFilesForType(type, filesPayload(), state.settings)
      setFieldErrors(errors)
      if (Object.keys(errors).length > 0) {
        setFormError('Vérifiez les pièces justificatives signalées.')
        return
      }
      setFieldErrors({})
      setStep(4)
    }
  }

  const goPrevious = () => {
    setFormError('')
    if (step > 1) setStep((step - 1) as Step)
  }

  const handleFile = (requirement: RequiredDocumentDef, file: File | undefined) => {
    if (!file) return
    const nextErrors = { ...fieldErrors }
    const key = `files.${requirement.code}`
    const ext = fileExtension(file.name)
    const maxBytes = state.settings.maxFileSizeMb * 1024 * 1024
    if (!state.settings.allowedExtensions.includes(ext)) {
      nextErrors[key] = `Format non autorisé. Formats acceptés : ${requirement.accept.join(', ')}.`
    } else if (!requirement.accept.includes(ext)) {
      nextErrors[key] = `Le format .${ext} n’est pas accepté pour « ${requirement.label} ».`
    } else if (file.size <= 0) {
      nextErrors[key] = 'Le fichier semble vide.'
    } else if (file.size > maxBytes) {
      nextErrors[key] = `Fichier trop volumineux : ${state.settings.maxFileSizeMb} Mo maximum.`
    } else {
      delete nextErrors[key]
    }
    setFieldErrors(nextErrors)
    setFiles((current) => ({
      ...current,
      [requirement.code]: { originalFilename: file.name, fileSize: file.size, mimeType: file.type },
    }))
  }

  const removeFile = (code: string) => {
    setFiles((current) => {
      const next = { ...current }
      delete next[code]
      return next
    })
  }

  const submit = async () => {
    if (!type || !state) throw new Error('Formulaire incomplet.')
    setFormError('')
    const result = await createRequest({
      documentTypeId: type.id,
      submittedData: data,
      retrievalMethod: 'digital',
      files: filesPayload(),
    })
    if (!result.ok) {
      const errors = result.fieldErrors ?? {}
      setFieldErrors(errors)
      setFormError(result.error)
      const keys = Object.keys(errors)
      if (keys.some((key) => key.startsWith('files.'))) setStep(3)
      else if (keys.length > 0) setStep(2)
      throw new Error(result.error)
    }
    submitted.current = true
    try {
      window.localStorage.removeItem(CITIZEN_DRAFT_KEY)
    } catch {
      // Ignorer.
    }
    toast.success('Demande soumise', {
      description: `Référence ${result.value.request.reference}. Vous pouvez suivre son traitement depuis votre espace.`,
    })
    router.push(`/citoyen/demandes/${result.value.request.id}`)
    return result
  }

  if (activeTypes.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <PageLead
          eyebrow="Nouvelle demande"
          title="Aucun document n’est ouvert aux demandes"
          description="Tous les types de documents de démonstration sont momentanément désactivés par l’administration."
        />
        <Panel className="p-6">
          <InfoNote tone="warning">
            Un administrateur doit réactiver au moins un type de document depuis le back-office (Types de documents) pour
            permettre le dépôt d’une nouvelle demande.
          </InfoNote>
          <Link href="/citoyen/demandes" className={`${secondaryButtonClass} mt-4`}>
            Retour à mes demandes
          </Link>
        </Panel>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow="Nouvelle demande"
        title="Déposer une demande de document fictif"
        description="Quatre étapes : choisissez le document, renseignez les informations demandées, joignez des pièces de démonstration puis relisez avant de soumettre."
      >
        <Link href="/citoyen/demandes" className={secondaryButtonClass}>
          <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
          Mes demandes
        </Link>
      </PageLead>

      {draftRestored ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--brand-soft)] bg-[var(--brand-soft)] px-4 py-3 text-[12.5px] text-[var(--brand-ink)]">
          <span className="flex items-start gap-2">
            <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-4 shrink-0" />
            <span>
              <span className="font-semibold">Brouillon local restauré.</span> Vous pouvez poursuivre votre demande là où
              vous l’aviez laissée. Ce brouillon reste uniquement dans ce navigateur.
            </span>
          </span>
          <button
            type="button"
            onClick={clearDraft}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
            Recommencer
          </button>
        </div>
      ) : null}

      <ol className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4" aria-label="Étapes de la demande">
        {STEPS.map((item) => {
          const done = item.step < step
          const current = item.step === step
          return (
            <li key={item.step}>
              <button
                type="button"
                disabled={item.step > step}
                onClick={() => {
                  if (item.step < step) {
                    setFormError('')
                    setStep(item.step)
                  }
                }}
                aria-current={current ? 'step' : undefined}
                className={`flex h-full w-full items-start gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none disabled:cursor-not-allowed ${
                  current
                    ? 'border-[var(--brand)] bg-[var(--brand-soft)]'
                    : done
                      ? 'border-[var(--line-strong)] bg-[var(--soft)] hover:border-[var(--brand)]'
                      : 'border-[var(--line)] bg-[var(--surface)] opacity-70'
                }`}
              >
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-semibold tabular-nums ${
                    current
                      ? 'bg-[var(--brand)] text-white'
                      : done
                        ? 'bg-[var(--brand)] text-white'
                        : 'bg-[var(--soft-strong)] text-[var(--muted)]'
                  }`}
                >
                  {done ? <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" /> : item.step}
                </span>
                <span className="min-w-0">
                  <span className={`block text-[13.5px] leading-snug font-semibold ${current ? 'text-[var(--brand-ink)]' : 'text-[var(--ink)]'}`}>
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] leading-snug text-[var(--muted)]">{item.hint}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Panel className="min-w-0 p-5 sm:p-6">
          {formError ? (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[12.5px] leading-relaxed font-medium text-red-800 dark:text-red-200"
            >
              <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
              {formError}
            </div>
          ) : null}

          {step === 1 ? (
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.02em]">1. Choisissez le document fictif</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
                Seuls les documents actifs sont proposés. Les conditions, délais et frais affichés sont indicatifs et
                fictifs.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {activeTypes.map((item) => {
                  const selected = item.id === typeId
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => chooseType(item)}
                      aria-pressed={selected}
                      className={`flex h-full flex-col rounded-2xl border p-4 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none ${
                        selected
                          ? 'border-[var(--brand)] bg-[var(--brand-soft)] ring-1 ring-[var(--brand)]'
                          : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--brand)] hover:bg-[var(--soft)]'
                      }`}
                    >
                      <span className="flex items-start gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                          <DocumentTypeIcon icon={item.icon} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14.5px] leading-snug font-semibold">{item.name}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-1.5">
                            <CategoryLabel>{item.category}</CategoryLabel>
                            <span className="rounded-full bg-[var(--soft-strong)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted)]">
                              {item.processingDays} j indicatifs
                            </span>
                          </span>
                        </span>
                        {selected ? (
                          <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-5 shrink-0 text-[var(--brand)]" />
                        ) : null}
                      </span>
                      <span className="mt-3 line-clamp-3 text-[12.5px] leading-relaxed text-[var(--muted)]">{item.description}</span>
                      <span className="mt-3 text-[11.5px] font-medium text-[var(--faint)]">
                        {item.formFields.length} champs · {item.requiredDocuments.filter((doc) => doc.required).length} pièce
                        {item.requiredDocuments.filter((doc) => doc.required).length > 1 ? 's' : ''} obligatoire
                        {item.requiredDocuments.filter((doc) => doc.required).length > 1 ? 's' : ''}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}

          {step === 2 && type ? (
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--brand-ink)] uppercase">{type.category}</p>
              <h2 className="mt-1 text-[18px] font-semibold tracking-[-0.02em]">2. Informations pour « {type.shortName} »</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
                Toutes les informations saisies doivent être fictives. Elles servent uniquement à alimenter le PDF de
                démonstration.
              </p>
              <div className="mt-5 flex flex-col gap-4">
                {type.formFields.map((field) => (
                  <DynamicField
                    key={field.key}
                    field={field}
                    value={data[field.key] ?? ''}
                    error={fieldErrors[field.key]}
                    onChange={(value) => {
                      setData((current) => ({ ...current, [field.key]: value }))
                      if (fieldErrors[field.key]) {
                        setFieldErrors((current) => {
                          const next = { ...current }
                          delete next[field.key]
                          return next
                        })
                      }
                    }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {step === 3 && type ? (
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.02em]">3. Mode de récupération et pièces</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
                Formats acceptés : {state.settings.allowedExtensions.map((extension) => `.${extension}`).join(', ')} ·{' '}
                {state.settings.maxFileSizeMb} Mo maximum par fichier. Les fichiers ne sont pas envoyés : seules leurs
                métadonnées fictives sont enregistrées dans ce navigateur.
              </p>

              <fieldset className="mt-5">
                <legend className="text-[12.5px] font-semibold text-[var(--ink)]">Mode de récupération du document</legend>
                <div className="mt-2 flex flex-col gap-2">
                  {type.allowedRetrievalMethods.map((method) => {
                    const operational = method === 'digital'
                    const checked = retrieval === method && operational
                    return (
                      <label
                        key={method}
                        className={`flex items-start gap-3 rounded-2xl border px-4 py-3 ${
                          checked ? 'border-[var(--brand)] bg-[var(--brand-soft)]' : 'border-[var(--line)] bg-[var(--surface)]'
                        } ${operational ? 'cursor-pointer' : 'cursor-not-allowed opacity-70'}`}
                      >
                        <input
                          type="radio"
                          name="retrievalMethod"
                          value={method}
                          checked={checked}
                          disabled={!operational}
                          onChange={() => setRetrieval(method)}
                          className="mt-1 size-4 accent-[#2563eb]"
                        />
                        <span className="min-w-0">
                          <span className="block text-[13.5px] font-semibold text-[var(--ink)]">
                            {RETRIEVAL_LABELS[method]}
                            {operational ? null : (
                              <span className="ml-2 rounded-full bg-[var(--soft-strong)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--muted)]">
                                Non opérationnel dans ce MVP
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block text-[12px] leading-relaxed text-[var(--muted)]">
                            {RETRIEVAL_DESCRIPTIONS[method]}
                          </span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              <div className="mt-6">
                <h3 className="text-[12.5px] font-semibold text-[var(--ink)]">Pièces justificatives de démonstration</h3>
                <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">
                  Chaque emplacement accepte un seul fichier. Une pièce obligatoire manquante bloque la soumission.
                </p>
                <div className="mt-3 flex flex-col gap-3">
                  {type.requiredDocuments.map((requirement) => {
                    const picked = files[requirement.code]
                    const error = fieldErrors[`files.${requirement.code}`]
                    const accept = requirement.accept.map((extension) => `.${extension}`).join(',')
                    return (
                      <div
                        key={requirement.code}
                        className={`rounded-2xl border px-4 py-3.5 ${
                          error ? 'border-red-500/40 bg-red-500/5' : 'border-[var(--line)] bg-[var(--soft)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-semibold text-[var(--ink)]">
                              {requirement.label}{' '}
                              {requirement.required ? (
                                <span className="ml-1 rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--brand-ink)]">
                                  Obligatoire
                                </span>
                              ) : (
                                <span className="ml-1 rounded-full bg-[var(--soft-strong)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--muted)]">
                                  Optionnel
                                </span>
                              )}
                            </p>
                            <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">{requirement.description}</p>
                          </div>
                          <span className="shrink-0 rounded-full border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--muted)]">
                            {requirement.accept.map((extension) => `.${extension}`).join(' ')}
                          </span>
                        </div>

                        {picked ? (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2.5">
                            <span className="flex min-w-0 items-center gap-2">
                              <HugeiconsIcon icon={Attachment01Icon} className="size-4 shrink-0 text-[var(--brand-ink)]" />
                              <span className="min-w-0">
                                <span className="block truncate text-[12.5px] font-semibold text-[var(--ink)]">{picked.originalFilename}</span>
                                <span className="block text-[11px] text-[var(--muted)]">{formatBytes(picked.fileSize)}</span>
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFile(requirement.code)}
                              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold text-red-700 transition-colors hover:bg-red-500/10 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none dark:text-red-300"
                            >
                              <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" />
                              Retirer
                            </button>
                          </div>
                        ) : null}

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-4 text-[12.5px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-within:ring-2 focus-within:ring-[var(--brand)] focus-within:outline-none">
                            <HugeiconsIcon icon={picked ? Upload04Icon : FileUploadIcon} className="size-4" />
                            {picked ? 'Remplacer le fichier' : 'Choisir un fichier'}
                            <input
                              type="file"
                              accept={accept}
                              className="sr-only"
                              aria-label={`Fichier pour ${requirement.label}`}
                              onChange={(event) => {
                                handleFile(requirement, event.target.files?.[0])
                                event.target.value = ''
                              }}
                            />
                          </label>
                          <span className="text-[11.5px] text-[var(--muted)]">Fichier fictif uniquement</span>
                        </div>

                        {error ? (
                          <p role="alert" className="mt-2 text-[12px] font-medium text-red-700 dark:text-red-300">
                            {error}
                          </p>
                        ) : null}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {step === 4 && type ? (
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.02em]">4. Vérifiez avant de soumettre</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">
                Relisez les informations ci-dessous. Après soumission, la demande entre dans le circuit de traitement de
                démonstration et vous pourrez suivre chaque étape.
              </p>

              <section className="mt-5">
                <h3 className="text-[12.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Document demandé</h3>
                <div className="mt-2 flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                    <DocumentTypeIcon icon={type.icon} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-semibold">{type.name}</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
                      {RETRIEVAL_LABELS.digital} · Délai indicatif {type.processingDays} jours · Frais fictifs{' '}
                      {type.demoFee > 0 ? `${type.demoFee.toLocaleString('fr-FR')} FCFA` : 'gratuits'}
                    </p>
                  </div>
                </div>
              </section>

              <section className="mt-5">
                <h3 className="text-[12.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Informations saisies</h3>
                <div className="mt-2">
                  <RequestDataGrid type={type} data={data} />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFormError('')
                    setStep(2)
                  }}
                  className={`${linkClass} mt-2 text-[12.5px]`}
                >
                  Modifier les informations
                </button>
              </section>

              <section className="mt-5">
                <h3 className="text-[12.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Pièces jointes</h3>
                <ul className="mt-2 flex flex-col gap-2">
                  {type.requiredDocuments.map((requirement) => {
                    const picked = files[requirement.code]
                    return (
                      <li
                        key={requirement.code}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3"
                      >
                        <span className="min-w-0">
                          <span className="block text-[12.5px] font-semibold text-[var(--ink)]">{requirement.label}</span>
                          <span className="block text-[11.5px] text-[var(--muted)]">
                            {requirement.required ? 'Obligatoire' : 'Optionnel'}
                          </span>
                        </span>
                        {picked ? (
                          <span className="flex min-w-0 items-center gap-2 text-[12.5px] text-[var(--ink)]">
                            <HugeiconsIcon icon={Attachment01Icon} className="size-4 shrink-0 text-[var(--brand-ink)]" />
                            <span className="max-w-[240px] truncate font-medium">{picked.originalFilename}</span>
                            <span className="shrink-0 text-[var(--muted)]">({formatBytes(picked.fileSize)})</span>
                          </span>
                        ) : (
                          <span className="text-[12px] text-[var(--faint)] italic">Non fournie</span>
                        )}
                      </li>
                    )
                  })}
                </ul>
                <button
                  type="button"
                  onClick={() => {
                    setFormError('')
                    setStep(3)
                  }}
                  className={`${linkClass} mt-2 text-[12.5px]`}
                >
                  Modifier les pièces
                </button>
              </section>

              <div className="mt-5">
                <InfoNote tone="brand">
                  En soumettant, vous confirmez que les informations et fichiers transmis sont fictifs et destinés à la
                  seule démonstration DEC Fast. Aucune valeur officielle ne sera délivrée.
                </InfoNote>
              </div>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-5">
            {step > 1 ? (
              <button type="button" onClick={goPrevious} className={secondaryButtonClass}>
                <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
                Étape précédente
              </button>
            ) : (
              <span className="text-[12px] text-[var(--muted)]">Étape 1 sur 4</span>
            )}

            {step < 4 ? (
              <button type="button" onClick={goNext} className={primaryButtonClass}>
                Continuer
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
              </button>
            ) : (
              <GlassActionButton
                type="button"
                size="md"
                className="dec-action"
                pendingLabel="Soumission de la demande"
                successLabel="Demande soumise"
                errorLabel="Vérifiez le formulaire"
                resetAfter={2500}
                onAction={submit}
              >
                Soumettre la demande
              </GlassActionButton>
            )}
          </div>
        </Panel>

        <aside className="flex min-w-0 flex-col gap-4">
          <Panel className="p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Récapitulatif</h2>
            {type ? (
              <div className="mt-3">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                    <DocumentTypeIcon icon={type.icon} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] leading-snug font-semibold">{type.name}</p>
                    <p className="mt-0.5 text-[12px] text-[var(--muted)]">{type.category}</p>
                  </div>
                </div>
                <dl className="mt-4 flex flex-col gap-2 text-[12.5px]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[var(--muted)]">Délai indicatif</dt>
                    <dd className="font-semibold">{type.processingDays} jours</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[var(--muted)]">Frais fictifs</dt>
                    <dd className="font-semibold">{type.demoFee > 0 ? `${type.demoFee.toLocaleString('fr-FR')} FCFA` : 'Gratuits'}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[var(--muted)]">Pièces fournies</dt>
                    <dd className="font-semibold tabular-nums">
                      {filesPayload().length} / {type.requiredDocuments.length}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-[11.5px] leading-relaxed text-[var(--faint)]">{type.feeNote}</p>
              </div>
            ) : (
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Choisissez un type de document à l’étape 1 pour afficher le récapitulatif de votre demande.
              </p>
            )}
          </Panel>

          {type && type.conditions.length > 0 ? (
            <Panel className="p-5">
              <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Conditions de démonstration</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {type.conditions.map((condition) => (
                  <li key={condition} className="flex items-start gap-2 text-[12px] leading-relaxed text-[var(--muted)]">
                    <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                    {condition}
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}

          <Panel className="p-5">
            <p className="flex items-center gap-2 text-[12.5px] font-semibold">
              <HugeiconsIcon icon={InformationCircleIcon} className="size-4 text-[var(--brand-ink)]" />
              Brouillon local
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--muted)]">
              {savedAt
                ? `Votre saisie est conservée dans ce navigateur (dernière sauvegarde le ${formatDateTime(savedAt)}).`
                : 'Votre saisie sera conservée dans ce navigateur au fil des étapes.'}
            </p>
          </Panel>
        </aside>
      </div>
    </div>
  )
}

function fieldTypeLabel(field: FormField): string {
  if (field.type === 'date') return 'Date (AAAA-MM-JJ)'
  if (field.type === 'year') return 'Année sur 4 chiffres'
  if (field.type === 'select') return 'Liste déroulante'
  if (field.type === 'textarea') return 'Texte long'
  return 'Texte'
}

function DynamicField({
  field,
  value,
  error,
  onChange,
}: {
  field: FormField
  value: string
  error?: string
  onChange: (value: string) => void
}) {
  const label = (
    <>
      {field.label}
      {field.required ? <span className="ml-0.5 text-[var(--brand-ink)]"> *</span> : null}
      <span className="ml-2 text-[11px] font-normal text-[var(--faint)]">{fieldTypeLabel(field)}</span>
    </>
  )

  if (field.type === 'select') {
    const options: GlassSelectOption[] = (field.options ?? []).map((option) => ({ value: option, label: option }))
    return (
      <div>
        <GlassSelect
          label={label}
          name={field.key}
          options={options}
          value={value || null}
          onValueChange={(next) => onChange(next ?? '')}
          placeholder="Choisissez une option"
          className="w-full"
        />
        {field.help ? <p className="mt-1.5 px-1 text-[12px] text-[var(--muted)]">{field.help}</p> : null}
        {error ? (
          <p role="alert" className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">
            {error}
          </p>
        ) : null}
      </div>
    )
  }

  if (field.type === 'textarea') {
    const id = `field-${field.key}`
    return (
      <div>
        <label htmlFor={id} className="mb-2 block px-1 text-[12.5px] font-semibold text-[var(--ink)]">
          {label}
        </label>
        <textarea
          id={id}
          name={field.key}
          rows={4}
          value={value}
          placeholder={field.placeholder}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          className={`w-full rounded-2xl border bg-[var(--surface)] px-4 py-3 text-[14px] leading-relaxed text-[var(--ink)] transition-colors placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none ${
            error ? 'border-red-500/60' : 'border-[var(--line-strong)]'
          }`}
        />
        {field.help ? <p className="mt-1.5 px-1 text-[12px] text-[var(--muted)]">{field.help}</p> : null}
        {error ? (
          <p role="alert" className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">
            {error}
          </p>
        ) : null}
      </div>
    )
  }

  return (
    <div>
      <label htmlFor={`field-${field.key}`} className="mb-2 block px-1 text-[12.5px] font-semibold text-[var(--ink)]">
        {label}
      </label>
      <GlassInput
        id={`field-${field.key}`}
        name={field.key}
        type={field.type === 'date' ? 'date' : 'text'}
        inputMode={field.type === 'year' ? 'numeric' : undefined}
        maxLength={field.type === 'year' ? 4 : field.type === 'text' ? 200 : undefined}
        value={value}
        placeholder={field.placeholder}
        onValueChange={(next) => onChange(field.type === 'year' ? next.replace(/\D/g, '').slice(0, 4) : next)}
        clearLabel={`Effacer ${field.label}`}
        aria-invalid={error ? true : undefined}
        className="w-full"
      />
      {field.help ? <p className="mt-1.5 px-1 text-[12px] text-[var(--muted)]">{field.help}</p> : null}
      {error ? (
        <p role="alert" className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  )
}
