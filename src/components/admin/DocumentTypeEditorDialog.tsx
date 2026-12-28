'use client'

import { ArrowLeft, ArrowRight, CircleAlert, Plus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/controls/dialog'
import { ActionButton, Button, Textarea } from '@/components/controls'
import { Checkbox } from '@/components/controls/checkbox'
import { SelectField } from '@/components/controls/select'
import { TextField } from '@/components/controls/text-field'
import { toast } from '@/components/controls/toaster'
import { errorTextClass, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { StepRail } from '@/components/shared/step-rail'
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

type EditorStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

const EDITOR_STEPS: { step: EditorStep; label: string; objective: string }[] = [
  { step: 1, label: 'Identification', objective: 'Choisissez le code technique et le nom court du document.' },
  { step: 2, label: 'Présentation', objective: 'Rédigez le nom complet et la description publique du document.' },
  { step: 3, label: 'Classement', objective: 'Définissez la catégorie et l’icône utilisées dans le catalogue.' },
  { step: 4, label: 'Diffusion', objective: 'Choisissez les modes de récupération et l’activation du document.' },
  { step: 5, label: 'Délais et frais', objective: 'Indiquez le délai indicatif et les frais affichés aux citoyens.' },
  { step: 6, label: 'Mention et conditions', objective: 'Précisez la mention sur les frais et les conditions de délivrance.' },
  { step: 7, label: 'Champs du formulaire', objective: 'Composez les informations demandées pour ce document.' },
  { step: 8, label: 'Pièces justificatives', objective: 'Listez les justificatifs à joindre et leurs formats acceptés.' },
]

const EDITOR_STEP_MATCHERS: Record<EditorStep, (key: string) => boolean> = {
  1: (key) => key === 'code' || key === 'shortName',
  2: (key) => key === 'name' || key === 'description',
  3: (key) => key === 'category' || key === 'icon',
  4: (key) => key === 'allowedRetrievalMethods' || key === 'isActive',
  5: (key) => key === 'processingDays' || key === 'demoFee',
  6: (key) => key === 'feeNote' || key === 'conditions',
  7: (key) => key === 'formFields' || key.startsWith('formFields.'),
  8: (key) => key === 'requiredDocuments' || key.startsWith('requiredDocuments.'),
}

const editorStepHeadingClass =
  'rounded-[var(--control-radius)] text-[16px] font-semibold tracking-[-0.01em] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none'

function editorStepForErrors(errors: Record<string, string>): EditorStep | null {
  const keys = Object.keys(errors)
  for (const step of EDITOR_STEPS) {
    if (keys.some((key) => EDITOR_STEP_MATCHERS[step.step](key))) return step.step
  }
  return null
}

const areaClass = 'min-h-[4.5rem] resize-y leading-relaxed'
const labelClass = 'dec-label'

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
    feeNote: 'Aucun paiement n’est demandé pour cette démarche.',
    allowedRetrievalMethods: ['digital'],
    conditionsText: 'Déposer des informations exactes et des pièces lisibles.\nLe document produit porte la mention légale.',
    formFields: [
      { key: 'nomDeclare', label: 'Nom déclaré', type: 'text', required: true, placeholder: 'Ex. : KOFFI', help: '', optionsText: '' },
      { key: 'anneeObtention', label: 'Année d’obtention', type: 'year', required: true, placeholder: 'Ex. : 2024', help: '', optionsText: '' },
    ],
    requiredDocuments: [
      { code: 'piece_identite', label: 'Pièce d’identité', description: 'Copie lisible d’une pièce d’identité.', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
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
  const { saveDocumentType } = useApp()
  const [draft, setDraft] = useState<Draft>(() => (editing ? draftFromType(editing) : emptyDraft()))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [step, setStep] = useState<EditorStep>(1)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef<EditorStep>(1)

  useEffect(() => {
    if (!open) return
    setDraft(editing ? draftFromType(editing) : emptyDraft())
    setErrors({})
    setFormError('')
    setStep(1)
    previousStep.current = 1
  }, [open, editing])

  useEffect(() => {
    if (!open) return
    if (previousStep.current === step) return
    previousStep.current = step
    stepHeading.current?.focus()
  }, [open, step])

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

  const goNext = () => {
    if (step >= 8) return
    setFormError('')
    const parsed = documentTypeInputSchema.safeParse(rawInput())
    const allErrors = parsed.success ? {} : zodFieldErrors(parsed.error)
    const relevant: Record<string, string> = {}
    for (const [key, message] of Object.entries(allErrors)) {
      if (EDITOR_STEP_MATCHERS[step](key)) relevant[key] = message
    }
    if (Object.keys(relevant).length > 0) {
      setErrors(relevant)
      setFormError('Corrigez les champs signalés avant de continuer.')
      return
    }
    setErrors({})
    setStep((step + 1) as EditorStep)
  }

  const goPrevious = () => {
    setFormError('')
    if (step > 1) setStep((step - 1) as EditorStep)
  }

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
      const target = editorStepForErrors(next)
      if (target) setStep(target)
      throw new Error(message)
    }
    const result = await saveDocumentType(rawInput())
    if (!result.ok) {
      const next = result.fieldErrors ?? {}
      setErrors(next)
      setFormError(result.error)
      const target = editorStepForErrors(next)
      if (target) setStep(target)
      throw new Error(result.error)
    }
    toast.success(editing ? 'Type de document mis à jour' : 'Type de document créé', {
      description: `${result.value.documentType.name} (${result.value.documentType.code}) ${result.value.documentType.isActive ? 'est actif' : 'est inactif'}.`,
    })
    onOpenChange(false)
    return result
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setErrors({})
          setFormError('')
        }
        onOpenChange(next)
      }}
    >
      <DialogContent size="xl">
        <DialogTitle>
          {editing ? `Modifier « ${editing.name} »` : 'Nouveau type de document'}
        </DialogTitle>
        <DialogDescription>
          Configurez le catalogue, le formulaire dynamique et les pièces exigées. Les modifications s’appliquent
          immédiatement aux nouvelles demandes.
        </DialogDescription>

        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p className="text-[11.5px] font-semibold tracking-[0.12em] text-[var(--brand-ink)] uppercase">
              Étape {step} sur {EDITOR_STEPS.length}
            </p>
            <p className="text-[11.5px] font-medium text-[var(--muted)] tabular-nums">
              {Math.round((step / EDITOR_STEPS.length) * 100)} %
            </p>
          </div>
          <StepRail
            className="mt-3"
            steps={EDITOR_STEPS.map((item) => item.label)}
            current={step}
            label="Étapes de la configuration du type de document"
          />
        </div>

        <div className="mt-4 flex flex-col gap-4">
          {formError ? (
            <p
              role="alert"
              className="dec-alert dec-alert-danger font-medium"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" />
              {formError}
            </p>
          ) : null}

          <div key={step} className="dec-step-enter" data-reveal-skip>
            <h3 ref={stepHeading} tabIndex={-1} className={editorStepHeadingClass}>
              {EDITOR_STEPS[step - 1].label}
            </h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
              {EDITOR_STEPS[step - 1].objective}
            </p>

            {step === 1 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="dt-code" className={labelClass}>Code (3 à 25 caractères, majuscules)</label>
                  <TextField
                    id="dt-code"
                    name="dt-code"
                    type="text"
                    size="sm"
                    value={draft.code}
                    onValueChange={(next) => patch('code', next.toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 25))}
                    placeholder="Ex. : DUPLICATA_BEPC"
                    clearLabel="Effacer le code"
                    className="w-full"
                  />
                  {errorFor('code') ? <p className={errorTextClass}>{errorFor('code')}</p> : null}
                </div>
                <div>
                  <label htmlFor="dt-short" className={labelClass}>Nom court (menu, tableaux)</label>
                  <TextField
                    id="dt-short"
                    name="dt-short"
                    type="text"
                    size="sm"
                    value={draft.shortName}
                    onValueChange={(next) => patch('shortName', next.slice(0, 30))}
                    placeholder="Ex. : Duplicata BEPC"
                    clearLabel="Effacer le nom court"
                    className="w-full"
                  />
                  {errorFor('shortName') ? <p className={errorTextClass}>{errorFor('shortName')}</p> : null}
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="mt-4 grid gap-3">
                <div>
                  <label htmlFor="dt-name" className={labelClass}>Nom complet du document</label>
                  <TextField
                    id="dt-name"
                    name="dt-name"
                    type="text"
                    size="sm"
                    value={draft.name}
                    onValueChange={(next) => patch('name', next.slice(0, 90))}
                    placeholder="Ex. : Duplicata de diplôme du BEPC"
                    clearLabel="Effacer le nom"
                    className="w-full"
                  />
                  {errorFor('name') ? <p className={errorTextClass}>{errorFor('name')}</p> : null}
                </div>
                <div>
                  <label htmlFor="dt-description" className={labelClass}>Description publique</label>
                  <Textarea
                    id="dt-description"
                    rows={3}
                    value={draft.description}
                    onValueChange={(next) => patch('description', next)}
                    placeholder="Décrivez le document et à quoi il sert."
                    className={areaClass}
                  />
                  {errorFor('description') ? <p className={errorTextClass}>{errorFor('description')}</p> : null}
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <SelectField
                    id="dt-category"
                    label="Catégorie"
                    name="dt-category"
                    value={draft.category}
                    onValueChange={(next) => {
                      if (next) patch('category', next as DocumentType['category'])
                    }}
                    options={CATEGORIES.map((category) => ({ value: category, label: category }))}
                    className="w-full"
                  />
                </div>
                <div>
                  <SelectField
                    id="dt-icon"
                    label="Icône"
                    name="dt-icon"
                    value={draft.icon}
                    onValueChange={(next) => {
                      if (next) patch('icon', next as DocumentTypeIcon)
                    }}
                    options={ICONS.map((icon) => ({ value: icon.value, label: icon.label }))}
                    className="w-full"
                  />
                </div>
              </div>
            ) : null}

            {step === 4 ? (
              <div className="mt-4 flex flex-col gap-3">
                <div>
                  <p className="dec-label">Modes de récupération autorisés</p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
                    {RETRIEVALS.map((method) => (
                      <Checkbox
                        key={method}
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
                  </div>
                  {errorFor('allowedRetrievalMethods') ? (
                    <p className={errorTextClass}>{errorFor('allowedRetrievalMethods')}</p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
                  <Checkbox
                    size="sm"
                    checked={draft.isActive}
                    onChange={(checked) => patch('isActive', checked)}
                    label="Type actif (proposé aux citoyens)"
                  />
                </div>
              </div>
            ) : null}

            {step === 5 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="dt-days" className={labelClass}>Délai indicatif (jours)</label>
                  <TextField
                    id="dt-days"
                    name="dt-days"
                    type="number"
                    min={1}
                    max={60}
                    size="sm"
                    value={draft.processingDays}
                    onValueChange={(next) => patch('processingDays', next)}
                    clearable={false}
                    className="w-full"
                  />
                  {errorFor('processingDays') ? <p className={errorTextClass}>{errorFor('processingDays')}</p> : null}
                </div>
                <div>
                  <label htmlFor="dt-fee" className={labelClass}>Frais indicatifs (FCFA)</label>
                  <TextField
                    id="dt-fee"
                    name="dt-fee"
                    type="number"
                    min={0}
                    max={100000}
                    step={100}
                    size="sm"
                    value={draft.demoFee}
                    onValueChange={(next) => patch('demoFee', next)}
                    clearable={false}
                    className="w-full"
                  />
                  {errorFor('demoFee') ? <p className={errorTextClass}>{errorFor('demoFee')}</p> : null}
                </div>
              </div>
            ) : null}

            {step === 6 ? (
              <div className="mt-4 grid gap-3">
                <div>
                  <label htmlFor="dt-fee-note" className={labelClass}>Mention sur les frais</label>
                  <TextField
                    id="dt-fee-note"
                    name="dt-fee-note"
                    type="text"
                    size="sm"
                    value={draft.feeNote}
                    onValueChange={(next) => patch('feeNote', next.slice(0, 200))}
                    placeholder="Ex. : frais de dossier, aucun paiement en ligne n’est encaissé."
                    clearLabel="Effacer la mention"
                    className="w-full"
                  />
                  {errorFor('feeNote') ? <p className={errorTextClass}>{errorFor('feeNote')}</p> : null}
                </div>
                <div>
                  <label htmlFor="dt-conditions" className={labelClass}>Conditions (une par ligne)</label>
                  <Textarea
                    id="dt-conditions"
                    rows={3}
                    value={draft.conditionsText}
                    onValueChange={(next) => patch('conditionsText', next)}
                    className={areaClass}
                  />
                  {errorFor('conditions') ? <p className={errorTextClass}>{errorFor('conditions')}</p> : null}
                </div>
              </div>
            ) : null}

            {step === 7 ? (
              <section className="mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-[12px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
                    Champs du formulaire ({draft.formFields.length})
                  </h4>
              <Button
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    formFields: [
                      ...current.formFields,
                      { key: `champ${current.formFields.length + 1}`, label: '', type: 'text', required: false, placeholder: '', help: '', optionsText: '' },
                    ],
                  }))
                }
                className={`${secondaryButtonClass} dec-btn-sm`}
              >
                <Plus className="size-3.5" />
                Ajouter un champ
              </Button>
            </div>
            {errorFor('formFields') ? <p className={errorTextClass}>{errorFor('formFields')}</p> : null}
            <div className="mt-3 flex flex-col gap-2.5">
              {draft.formFields.map((field, index) => (
                <div key={index} className="rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] p-3.5">
                  <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_150px_120px_40px] sm:items-end">
                    <div>
                      <label htmlFor={`dt-field-key-${index}`} className={labelClass}>Clé technique</label>
                      <TextField
                        id={`dt-field-key-${index}`}
                        name={`dt-field-key-${index}`}
                        type="text"
                        size="sm"
                        value={field.key}
                        onValueChange={(next) => updateField(index, { key: next })}
                        placeholder="ex. nomDeclare"
                        clearable={false}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label htmlFor={`dt-field-label-${index}`} className={labelClass}>Libellé affiché</label>
                      <TextField
                        id={`dt-field-label-${index}`}
                        name={`dt-field-label-${index}`}
                        type="text"
                        size="sm"
                        value={field.label}
                        onValueChange={(next) => updateField(index, { label: next })}
                        placeholder="Ex. : Nom déclaré"
                        clearable={false}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label htmlFor={`dt-field-type-${index}`} className={labelClass}>Type</label>
                      <SelectField
                        id={`dt-field-type-${index}`}
                        label="Type"
                        name={`dt-field-type-${index}`}
                        value={field.type}
                        onValueChange={(next) => {
                          if (next) updateField(index, { type: next as FormFieldType })
                        }}
                        options={FIELD_TYPES.map((type) => ({ value: type.value, label: type.label }))}
                        className="w-full"
                      />
                    </div>
                    <div className="flex h-10 items-center">
                      <Checkbox
                        size="sm"
                        checked={field.required}
                        onChange={(checked) => updateField(index, { required: checked })}
                        label="Obligatoire"
                      />
                    </div>
                    <Button
                      onClick={() =>
                        setDraft((current) => ({ ...current, formFields: current.formFields.filter((_, i) => i !== index) }))
                      }
                      aria-label={`Supprimer le champ ${index + 1}`}
                      title="Supprimer ce champ"
                      className="dec-btn dec-btn-ghost-danger dec-btn-icon"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor={`dt-field-placeholder-${index}`} className={labelClass}>Placeholder (facultatif)</label>
                      <TextField
                        id={`dt-field-placeholder-${index}`}
                        name={`dt-field-placeholder-${index}`}
                        type="text"
                        size="sm"
                        value={field.placeholder}
                        onValueChange={(next) => updateField(index, { placeholder: next })}
                        clearable={false}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label htmlFor={`dt-field-help-${index}`} className={labelClass}>Aide affichée (facultatif)</label>
                      <TextField
                        id={`dt-field-help-${index}`}
                        name={`dt-field-help-${index}`}
                        type="text"
                        size="sm"
                        value={field.help}
                        onValueChange={(next) => updateField(index, { help: next })}
                        clearable={false}
                        className="w-full"
                      />
                    </div>
                    {field.type === 'select' ? (
                      <div className="sm:col-span-2">
                        <label htmlFor={`dt-field-options-${index}`} className={labelClass}>Options (séparées par des virgules)</label>
                        <TextField
                          id={`dt-field-options-${index}`}
                          name={`dt-field-options-${index}`}
                          type="text"
                          size="sm"
                          value={field.optionsText}
                          onValueChange={(next) => updateField(index, { optionsText: next })}
                          placeholder="Ex. : Série A, Série C, Série D"
                          clearable={false}
                          className="w-full"
                        />
                      </div>
                    ) : null}
                  </div>
                  {errorFor(`formFields.${index}.key`) || errorFor(`formFields.${index}.label`) || errorFor(`formFields.${index}.options`) ? (
                    <p className={errorTextClass}>
                      {errorFor(`formFields.${index}.key`) ?? errorFor(`formFields.${index}.label`) ?? errorFor(`formFields.${index}.options`)}
                    </p>
                  ) : null}
                </div>
              ))}
              </div>
              </section>
            ) : null}

            {step === 8 ? (
              <section className="mt-4">
                <div className="rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-3.5 py-3 text-[12px] leading-relaxed">
                  <p className="font-semibold text-[var(--ink)]">Récapitulatif</p>
                  <p className="mt-1 text-[var(--muted)]">
                    {draft.name.trim() || 'Nom à définir'} · {draft.code.trim() || 'code à définir'} · {draft.category}
                  </p>
                  <p className="text-[var(--muted)]">
                    {draft.formFields.length} champ{draft.formFields.length > 1 ? 's' : ''} · {draft.requiredDocuments.length}{' '}
                    pièce{draft.requiredDocuments.length > 1 ? 's' : ''} · {draft.processingDays || '0'} jour
                    {draft.processingDays === '1' ? '' : 's'} · {draft.isActive ? 'Actif' : 'Inactif'}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-[12px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">
                    Pièces justificatives ({draft.requiredDocuments.length})
                  </h4>
              <Button
                onClick={() =>
                  setDraft((current) => ({
                    ...current,
                    requiredDocuments: [
                      ...current.requiredDocuments,
                      { code: `piece${current.requiredDocuments.length + 1}`, label: '', description: '', required: true, accept: ['pdf', 'jpg', 'jpeg', 'png'] },
                    ],
                  }))
                }
                className={`${secondaryButtonClass} dec-btn-sm`}
              >
                <Plus className="size-3.5" />
                Ajouter une pièce
              </Button>
            </div>
            {errorFor('requiredDocuments') ? <p className={errorTextClass}>{errorFor('requiredDocuments')}</p> : null}
            <div className="mt-3 flex flex-col gap-2.5">
              {draft.requiredDocuments.map((document, index) => (
                <div key={index} className="rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] p-3.5">
                  <div className="grid gap-2.5 sm:grid-cols-[170px_minmax(0,1fr)_minmax(0,1.2fr)_40px] sm:items-end">
                    <div>
                      <label htmlFor={`dt-doc-code-${index}`} className={labelClass}>Code de la pièce</label>
                      <TextField
                        id={`dt-doc-code-${index}`}
                        name={`dt-doc-code-${index}`}
                        type="text"
                        size="sm"
                        value={document.code}
                        onValueChange={(next) => updateDoc(index, { code: next.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
                        placeholder="ex. piece_identite"
                        clearable={false}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label htmlFor={`dt-doc-label-${index}`} className={labelClass}>Libellé</label>
                      <TextField
                        id={`dt-doc-label-${index}`}
                        name={`dt-doc-label-${index}`}
                        type="text"
                        size="sm"
                        value={document.label}
                        onValueChange={(next) => updateDoc(index, { label: next })}
                        placeholder="Ex. : Pièce d’identité"
                        clearable={false}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label htmlFor={`dt-doc-description-${index}`} className={labelClass}>Description</label>
                      <TextField
                        id={`dt-doc-description-${index}`}
                        name={`dt-doc-description-${index}`}
                        type="text"
                        size="sm"
                        value={document.description}
                        onValueChange={(next) => updateDoc(index, { description: next })}
                        placeholder="Ex. : Copie lisible."
                        clearable={false}
                        className="w-full"
                      />
                    </div>
                    <Button
                      onClick={() =>
                        setDraft((current) => ({
                          ...current,
                          requiredDocuments: current.requiredDocuments.filter((_, i) => i !== index),
                        }))
                      }
                      aria-label={`Supprimer la pièce ${index + 1}`}
                      title="Supprimer cette pièce"
                      className="dec-btn dec-btn-ghost-danger dec-btn-icon"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <Checkbox
                      size="sm"
                      checked={document.required}
                      onChange={(checked) => updateDoc(index, { required: checked })}
                      label="Pièce obligatoire"
                    />
                    <span className="text-[11.5px] font-semibold text-[var(--muted)]">Formats acceptés :</span>
                    {ACCEPT_CHOICES.map((extension) => (
                      <Checkbox
                        key={extension}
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
                    <p className={errorTextClass}>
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
            ) : null}
          </div>
        </div>

        <DialogFooter stack={false} className="mt-5">
          <DialogClose type="button" variant="quiet">
            Annuler
          </DialogClose>
          {step > 1 ? (
            <Button type="button" onClick={goPrevious} className={secondaryButtonClass}>
              <ArrowLeft className="size-4" />
              Précédent
            </Button>
          ) : null}
          {step < 8 ? (
            <Button type="button" onClick={goNext} className={primaryButtonClass}>
              Continuer
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <ActionButton
              type="button"
              size="md"
              pendingLabel="Enregistrement"
              successLabel={editing ? 'Type mis à jour' : 'Type créé'}
              errorLabel="Vérifiez le formulaire"
              resetKey={`${editing?.id ?? 'new'}-${open}`}
              onAction={save}
            >
              {editing ? 'Enregistrer les modifications' : 'Créer le type de document'}
            </ActionButton>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
