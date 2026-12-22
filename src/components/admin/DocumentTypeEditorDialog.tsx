'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, Delete02Icon, PlusSignIcon } from '@hugeicons/core-free-icons'
import { useEffect, useState } from 'react'

import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import { GlassActionButton } from '@/components/liquid-glass'
import { Checkbox } from '@/components/liquid-glass/controls/Checkbox'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { toast } from '@/components/liquid-glass/glass-toast'
import { useApp } from '@/components/providers/AppProvider'
import type {
  DocumentType,
  DocumentTypeIcon,
  FormFieldType,
  RetrievalMethod,
} from '@/lib/decfast/types'
import { documentTypeInputSchema, zodFieldErrors } from '@/lib/decfast/validation'
import { RETRIEVAL_LABELS } from '@/lib/decfast/workflow'

type FieldDraft = {
  key: string
  label: string
  type: FormFieldType
  required: boolean
  placeholder: string
  help: string
  optionsText: string
}

type DocDraft = {
  code: string
  label: string
  description: string
  required: boolean
  accept: string[]
}

type Draft = {
  code: string
  name: string
  shortName: string
  description: string
  category: DocumentType['category']
  icon: DocumentTypeIcon
  isActive: boolean
  processingDays: string
  demoFee: string
  feeNote: string
  allowedRetrievalMethods: RetrievalMethod[]
  conditionsText: string
  formFields: FieldDraft[]
  requiredDocuments: DocDraft[]
}

const ACCEPT_CHOICES = ['pdf', 'jpg', 'jpeg', 'png'] as const
const FIELD_TYPES: { value: FormFieldType; label: string }[] = [
  { value: 'text', label: 'Texte court' },
  { value: 'date', label: 'Date' },
  { value: 'year', label: 'Année' },
  { value: 'select', label: 'Liste déroulante' },
  { value: 'textarea', label: 'Texte long' },
]
const CATEGORIES: DocumentType['category'][] = ['Diplôme', 'Attestation', 'Relevé']
const ICONS: { value: DocumentTypeIcon; label: string }[] = [
  { value: 'school', label: 'École' },
  { value: 'diploma', label: 'Diplôme' },
  { value: 'certificate', label: 'Certificat' },
  { value: 'scroll', label: 'Parchemin' },
]
const RETRIEVALS: RetrievalMethod[] = ['digital', 'physical_delivery', 'physical_pickup']

const inputClass =
  'h-10 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[13px] text-[var(--ink)] placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none'
const areaClass =
  'w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-[13px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none'
const labelClass = 'mb-1.5 block text-[12px] font-semibold text-[var(--ink)]'

function emptyDraft(): Draft {
  return {
    code: '',
    name: '',
    shortName: '',
    description: '',
    category: 'Attestation',
    icon: 'certificate',
    isActive: true,
    processingDays: '7',
    demoFee: '0',
    feeNote: 'Frais fictifs de démonstration, aucun paiement réel n’est demandé.',
    allowedRetrievalMethods: ['digital'],
    conditionsText: 'Déposer uniquement des informations et des pièces fictives.\nLe document produit porte la mention de démonstration.',
    formFields: [
      { key: 'nomDeclare', label: 'Nom déclaré (fictif)', type: 'text', required: true, placeholder: 'Ex. : KOFFI', help: '', optionsText: '' },
      { key: 'anneeObtention', label: 'Année d’obtention', type: 'year', required: true, placeholder: 'Ex. : 2024', help: '', optionsText: '' },
    ],
    requiredDocuments: [
      { code: 'piece_identite', label: 'Pièce d’identité fictive', description: 'Copie d’une pièce d’identité de démonstration.', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
    ],
  }
}

function draftFromType(type: DocumentType): Draft {
  return {
    code: type.code,
    name: type.name,
    shortName: type.shortName,
    description: type.description,
    category: type.category,
    icon: type.icon,
    isActive: type.isActive,
    processingDays: String(type.processingDays),
    demoFee: String(type.demoFee),
    feeNote: type.feeNote,
    allowedRetrievalMethods: [...type.allowedRetrievalMethods],
    conditionsText: type.conditions.join('\n'),
    formFields: type.formFields.map((field) => ({
      key: field.key,
      label: field.label,
      type: field.type,
      required: field.required,
      placeholder: field.placeholder ?? '',
      help: field.help ?? '',
      optionsText: (field.options ?? []).join(', '),
    })),
    requiredDocuments: type.requiredDocuments.map((document) => ({
      code: document.code,
      label: document.label,
      description: document.description,
      required: document.required,
      accept: [...document.accept],
    })),
  }
}

export function DocumentTypeEditorDialog({
  open,
  editing,
  onOpenChange,
}: {
  open: boolean
  editing: DocumentType | null
  onOpenChange: (open: boolean) => void
}) {
  const { saveDocumentType, theme } = useApp()
  const [draft, setDraft] = useState<Draft>(() => (editing ? draftFromType(editing) : emptyDraft()))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (!open) return
    setDraft(editing ? draftFromType(editing) : emptyDraft())
    setErrors({})
    setFormError('')
  }, [open, editing])

  const errorFor = (key: string) => errors[key]

  const patch = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    if (errorFor(key)) {
      setErrors((current) => {
        const next = { ...current }
        delete next[key as string]
        return next
      })
    }
  }

  const updateField = (index: number, patchField: Partial<FieldDraft>) => {
    setDraft((current) => ({
      ...current,
      formFields: current.formFields.map((field, i) => (i === index ? { ...field, ...patchField } : field)),
    }))
  }

  const updateDoc = (index: number, patchDoc: Partial<DocDraft>) => {
    setDraft((current) => ({
      ...current,
      requiredDocuments: current.requiredDocuments.map((document, i) => (i === index ? { ...document, ...patchDoc } : document)),
    }))
  }

  const rawInput = () => ({
    id: editing?.id,
    code: draft.code,
    name: draft.name,
    shortName: draft.shortName,
    description: draft.description,
    category: draft.category,
    icon: draft.icon,
    isActive: draft.isActive,
    processingDays: draft.processingDays,
    demoFee: draft.demoFee,
    feeNote: draft.feeNote,
    allowedRetrievalMethods: draft.allowedRetrievalMethods,
    conditions: draft.conditionsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean),
    formFields: draft.formFields.map((field) => ({
      key: field.key,
      label: field.label,
      type: field.type,
      required: field.required,
      placeholder: field.placeholder.trim() || undefined,
      help: field.help.trim() || undefined,
      options:
        field.type === 'select'
          ? field.optionsText
              .split(',')
              .map((option) => option.trim())
              .filter(Boolean)
          : undefined,
    })),
    requiredDocuments: draft.requiredDocuments.map((document) => ({
      code: document.code,
      label: document.label,
      description: document.description,
      required: document.required,
      accept: document.accept,
    })),
  })

  const save = async () => {
    setFormError('')
    const parsed = documentTypeInputSchema.safeParse(rawInput())
    if (parsed.success) {
      setErrors({})
    } else {
      const next = zodFieldErrors(parsed.error)
      setErrors(next)
      const message = parsed.error.issues[0]?.message ?? 'Vérifiez la configuration du type de document.'
      setFormError(message)
      throw new Error(message)
    }
    const result = await saveDocumentType(rawInput())
    if (!result.ok) {
      setErrors(result.fieldErrors ?? {})
      setFormError(result.error)
      throw new Error(result.error)
    }
    toast.success(editing ? 'Type de document mis à jour' : 'Type de document créé', {
      description: `${result.value.documentType.name} (${result.value.documentType.code}) ${result.value.documentType.isActive ? 'est actif' : 'est inactif'}.`,
    })
    onOpenChange(false)
    return result
  }

  return (
    <GlassDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setErrors({})
          setFormError('')
        }
        onOpenChange(next)
      }}
    >
      <GlassDialogContent className="!w-[min(58rem,calc(100vw-2rem))] !overflow-y-auto">
        <GlassDialogTitle>
          {editing ? `Modifier « ${editing.name} »` : 'Nouveau type de document'}
        </GlassDialogTitle>
        <GlassDialogDescription>
          Configurez le catalogue, le formulaire dynamique et les pièces exigées. Les modifications s’appliquent
          immédiatement aux nouvelles demandes de démonstration.
        </GlassDialogDescription>

        <div className="mt-3 flex flex-col gap-5">
          {formError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed font-medium text-red-800 dark:text-red-200"
            >
              <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
              {formError}
            </p>
          ) : null}

          <section>
            <h3 className="text-[12px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">Identification</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="dt-code" className={labelClass}>Code (3 à 25 caractères, majuscules)</label>
                <GlassInput
                  name="dt-code"
                  type="text"
                  size="sm"
                  value={draft.code}
                  onValueChange={(next) => patch('code', next.toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 25))}
                  placeholder="Ex. : DUPLICATA_BEPC"
                  clearLabel="Effacer le code"
                  className="w-full"
                />
                {errorFor('code') ? <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('code')}</p> : null}
              </div>
              <div>
                <label htmlFor="dt-short" className={labelClass}>Nom court (menu, tableaux)</label>
                <GlassInput
                  name="dt-short"
                  type="text"
                  size="sm"
                  value={draft.shortName}
                  onValueChange={(next) => patch('shortName', next.slice(0, 30))}
                  placeholder="Ex. : Duplicata BEPC"
                  clearLabel="Effacer le nom court"
                  className="w-full"
                />
                {errorFor('shortName') ? <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('shortName')}</p> : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="dt-name" className={labelClass}>Nom complet du document</label>
                <GlassInput
                  name="dt-name"
                  type="text"
                  size="sm"
                  value={draft.name}
                  onValueChange={(next) => patch('name', next.slice(0, 90))}
                  placeholder="Ex. : Duplicata de diplôme du BEPC (démonstration)"
                  clearLabel="Effacer le nom"
                  className="w-full"
                />
                {errorFor('name') ? <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('name')}</p> : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="dt-description" className={labelClass}>Description publique</label>
                <textarea
                  id="dt-description"
                  rows={3}
                  value={draft.description}
                  onChange={(event) => patch('description', event.target.value)}
                  placeholder="Décrivez le document fictif et à quoi il sert dans la démonstration."
                  className={areaClass}
                />
                {errorFor('description') ? <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('description')}</p> : null}
              </div>
              <div>
                <label htmlFor="dt-category" className={labelClass}>Catégorie</label>
                <select
                  id="dt-category"
                  value={draft.category}
                  onChange={(event) => patch('category', event.target.value as DocumentType['category'])}
                  className={inputClass}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="dt-icon" className={labelClass}>Icône</label>
                <select
                  id="dt-icon"
                  value={draft.icon}
                  onChange={(event) => patch('icon', event.target.value as DocumentTypeIcon)}
                  className={inputClass}
                >
                  {ICONS.map((icon) => (
                    <option key={icon.value} value={icon.value}>{icon.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="dt-days" className={labelClass}>Délai indicatif (jours)</label>
                <input
                  id="dt-days"
                  type="number"
                  min={1}
                  max={60}
                  value={draft.processingDays}
                  onChange={(event) => patch('processingDays', event.target.value)}
                  className={inputClass}
                />
                {errorFor('processingDays') ? <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('processingDays')}</p> : null}
              </div>
              <div>
                <label htmlFor="dt-fee" className={labelClass}>Frais fictifs indicatifs (FCFA)</label>
                <input
                  id="dt-fee"
                  type="number"
                  min={0}
                  max={100000}
                  step={100}
                  value={draft.demoFee}
                  onChange={(event) => patch('demoFee', event.target.value)}
                  className={inputClass}
                />
                {errorFor('demoFee') ? <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('demoFee')}</p> : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="dt-fee-note" className={labelClass}>Mention sur les frais fictifs</label>
                <GlassInput
                  name="dt-fee-note"
                  type="text"
                  size="sm"
                  value={draft.feeNote}
                  onValueChange={(next) => patch('feeNote', next.slice(0, 200))}
                  placeholder="Ex. : frais fictifs, aucun paiement réel n’est encaissé."
                  clearLabel="Effacer la mention"
                  className="w-full"
                />
                {errorFor('feeNote') ? <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('feeNote')}</p> : null}
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-[12px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
              Modes de récupération, statut et conditions
            </h3>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
              {RETRIEVALS.map((method) => (
                <Checkbox
                  key={method}
                  theme={theme}
                  color="#2563EB"
                  size="sm"
                  checked={draft.allowedRetrievalMethods.includes(method)}
                  onChange={(checked) => {
                    const next = checked
                      ? [...draft.allowedRetrievalMethods, method]
                      : draft.allowedRetrievalMethods.filter((item) => item !== method)
                    patch('allowedRetrievalMethods', next)
                  }}
                  label={RETRIEVAL_LABELS[method]}
                />
              ))}
              <Checkbox
                theme={theme}
                color="#2563EB"
                size="sm"
                checked={draft.isActive}
                onChange={(checked) => patch('isActive', checked)}
                label="Type actif (proposé aux citoyens)"
              />
            </div>
            {errorFor('allowedRetrievalMethods') ? (
              <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('allowedRetrievalMethods')}</p>
            ) : null}
            <div className="mt-3">
              <label htmlFor="dt-conditions" className={labelClass}>Conditions de démonstration (une par ligne)</label>
              <textarea
                id="dt-conditions"
                rows={3}
                value={draft.conditionsText}
                onChange={(event) => patch('conditionsText', event.target.value)}
                className={areaClass}
              />
              {errorFor('conditions') ? <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('conditions')}</p> : null}
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[12px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
                Champs du formulaire ({draft.formFields.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    formFields: [
                      ...current.formFields,
                      { key: `champ${current.formFields.length + 1}`, label: '', type: 'text', required: false, placeholder: '', help: '', optionsText: '' },
                    ],
                  }))
                }
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                Ajouter un champ
              </button>
            </div>
            {errorFor('formFields') ? <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('formFields')}</p> : null}
            <div className="mt-3 flex flex-col gap-2.5">
              {draft.formFields.map((field, index) => (
                <div key={index} className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5">
                  <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_150px_120px_36px] sm:items-end">
                    <div>
                      <label htmlFor={`dt-field-key-${index}`} className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">Clé technique</label>
                      <input
                        id={`dt-field-key-${index}`}
                        type="text"
                        value={field.key}
                        onChange={(event) => updateField(index, { key: event.target.value })}
                        placeholder="ex. nomDeclare"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={`dt-field-label-${index}`} className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">Libellé affiché</label>
                      <input
                        id={`dt-field-label-${index}`}
                        type="text"
                        value={field.label}
                        onChange={(event) => updateField(index, { label: event.target.value })}
                        placeholder="Ex. : Nom déclaré (fictif)"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={`dt-field-type-${index}`} className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">Type</label>
                      <select
                        id={`dt-field-type-${index}`}
                        value={field.type}
                        onChange={(event) => updateField(index, { type: event.target.value as FormFieldType })}
                        className={inputClass}
                      >
                        {FIELD_TYPES.map((type) => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex h-10 items-center">
                      <Checkbox
                        theme={theme}
                        color="#2563EB"
                        size="sm"
                        checked={field.required}
                        onChange={(checked) => updateField(index, { required: checked })}
                        label="Obligatoire"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((current) => ({ ...current, formFields: current.formFields.filter((_, i) => i !== index) }))
                      }
                      aria-label={`Supprimer le champ ${index + 1}`}
                      title="Supprimer ce champ"
                      className="grid size-9 place-items-center rounded-lg text-[var(--muted)] transition-colors hover:bg-red-500/10 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none dark:hover:text-red-300"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </button>
                  </div>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor={`dt-field-placeholder-${index}`} className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">Placeholder (facultatif)</label>
                      <input
                        id={`dt-field-placeholder-${index}`}
                        type="text"
                        value={field.placeholder}
                        onChange={(event) => updateField(index, { placeholder: event.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={`dt-field-help-${index}`} className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">Aide affichée (facultatif)</label>
                      <input
                        id={`dt-field-help-${index}`}
                        type="text"
                        value={field.help}
                        onChange={(event) => updateField(index, { help: event.target.value })}
                        className={inputClass}
                      />
                    </div>
                    {field.type === 'select' ? (
                      <div className="sm:col-span-2">
                        <label htmlFor={`dt-field-options-${index}`} className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">Options (séparées par des virgules)</label>
                        <input
                          id={`dt-field-options-${index}`}
                          type="text"
                          value={field.optionsText}
                          onChange={(event) => updateField(index, { optionsText: event.target.value })}
                          placeholder="Ex. : Série A, Série C, Série D"
                          className={inputClass}
                        />
                      </div>
                    ) : null}
                  </div>
                  {errorFor(`formFields.${index}.key`) || errorFor(`formFields.${index}.label`) || errorFor(`formFields.${index}.options`) ? (
                    <p className="mt-2 text-[12px] font-medium text-red-700 dark:text-red-300">
                      {errorFor(`formFields.${index}.key`) ?? errorFor(`formFields.${index}.label`) ?? errorFor(`formFields.${index}.options`)}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[12px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
                Pièces justificatives ({draft.requiredDocuments.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    requiredDocuments: [
                      ...current.requiredDocuments,
                      { code: `piece${current.requiredDocuments.length + 1}`, label: '', description: '', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
                    ],
                  }))
                }
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                Ajouter une pièce
              </button>
            </div>
            {errorFor('requiredDocuments') ? <p className="mt-1.5 text-[12px] font-medium text-red-700 dark:text-red-300">{errorFor('requiredDocuments')}</p> : null}
            <div className="mt-3 flex flex-col gap-2.5">
              {draft.requiredDocuments.map((document, index) => (
                <div key={index} className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5">
                  <div className="grid gap-2.5 sm:grid-cols-[170px_minmax(0,1fr)_minmax(0,1.2fr)_36px] sm:items-end">
                    <div>
                      <label htmlFor={`dt-doc-code-${index}`} className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">Code de la pièce</label>
                      <input
                        id={`dt-doc-code-${index}`}
                        type="text"
                        value={document.code}
                        onChange={(event) => updateDoc(index, { code: event.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
                        placeholder="ex. piece_identite"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={`dt-doc-label-${index}`} className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">Libellé</label>
                      <input
                        id={`dt-doc-label-${index}`}
                        type="text"
                        value={document.label}
                        onChange={(event) => updateDoc(index, { label: event.target.value })}
                        placeholder="Ex. : Pièce d’identité fictive"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={`dt-doc-description-${index}`} className="mb-1 block text-[11px] font-semibold text-[var(--muted)]">Description</label>
                      <input
                        id={`dt-doc-description-${index}`}
                        type="text"
                        value={document.description}
                        onChange={(event) => updateDoc(index, { description: event.target.value })}
                        placeholder="Ex. : Copie fictive lisible."
                        className={inputClass}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((current) => ({
                          ...current,
                          requiredDocuments: current.requiredDocuments.filter((_, i) => i !== index),
                        }))
                      }
                      aria-label={`Supprimer la pièce ${index + 1}`}
                      title="Supprimer cette pièce"
                      className="grid size-9 place-items-center rounded-lg text-[var(--muted)] transition-colors hover:bg-red-500/10 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none dark:hover:text-red-300"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <Checkbox
                      theme={theme}
                      color="#2563EB"
                      size="sm"
                      checked={document.required}
                      onChange={(checked) => updateDoc(index, { required: checked })}
                      label="Pièce obligatoire"
                    />
                    <span className="text-[11.5px] font-semibold text-[var(--muted)]">Formats acceptés :</span>
                    {ACCEPT_CHOICES.map((extension) => (
                      <Checkbox
                        key={extension}
                        theme={theme}
                        color="#2563EB"
                        size="sm"
                        checked={document.accept.includes(extension)}
                        onChange={(checked) =>
                          updateDoc(index, {
                            accept: checked
                              ? [...document.accept, extension]
                              : document.accept.filter((item) => item !== extension),
                          })
                        }
                        label={`.${extension}`}
                      />
                    ))}
                  </div>
                  {errorFor(`requiredDocuments.${index}.code`) ||
                  errorFor(`requiredDocuments.${index}.label`) ||
                  errorFor(`requiredDocuments.${index}.description`) ||
                  errorFor(`requiredDocuments.${index}.accept`) ? (
                    <p className="mt-2 text-[12px] font-medium text-red-700 dark:text-red-300">
                      {errorFor(`requiredDocuments.${index}.code`) ??
                        errorFor(`requiredDocuments.${index}.label`) ??
                        errorFor(`requiredDocuments.${index}.description`) ??
                        errorFor(`requiredDocuments.${index}.accept`)}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        </div>

        <GlassDialogFooter stack={false} className="mt-5">
          <GlassDialogClose type="button" variant="quiet">
            Annuler
          </GlassDialogClose>
          <GlassActionButton
            type="button"
            size="md"
            className="dec-action"
            pendingLabel="Enregistrement"
            successLabel={editing ? 'Type mis à jour' : 'Type créé'}
            errorLabel="Vérifiez le formulaire"
            resetKey={`${editing?.id ?? 'new'}-${open}`}
            onAction={save}
          >
            {editing ? 'Enregistrer les modifications' : 'Créer le type de document'}
          </GlassActionButton>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
