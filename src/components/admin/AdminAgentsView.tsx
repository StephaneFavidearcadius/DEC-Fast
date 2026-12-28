'use client'

import { ArrowLeft, ArrowRight, Check, CircleAlert, CircleCheck, Info, Mail, Pencil, Plus, Users } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'

import { Button } from '@/components/controls'
import { Switch } from '@/components/controls/switch'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/controls/dialog'
import { TextField } from '@/components/controls/text-field'
import { SelectField } from '@/components/controls/select'
import { toast } from '@/components/controls/toaster'
import { InfoNote, PageLead, PageLoading, Panel, StatCard, StatusPill, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { StepRail } from '@/components/shared/step-rail'
import { formatDateTime, initialsOf } from '@/lib/decfast/format'
import { ROLE_LABELS } from '@/lib/decfast/permissions'
import type { StaffAccount } from '@/lib/decfast/types'
import { staffAccountInputSchema, zodFieldErrors } from '@/lib/decfast/validation'

const ROLE_OPTIONS = [
  { value: 'agent', label: 'Agent de traitement' },
  { value: 'admin', label: 'Administrateur' },
]

type CreateDraft = {
  firstName: string
  lastName: string
  email: string
  password: string
  service: string
  role: 'agent' | 'admin'
}

function emptyCreate(): CreateDraft {
  return { firstName: '', lastName: '', email: '', password: '', service: '', role: 'agent' }
}

type CreateStep = 1 | 2 | 3

const CREATE_STEPS: { step: CreateStep; label: string; objective: string }[] = [
  { step: 1, label: 'Identité', objective: 'Renseignez le prénom et le nom de la personne.' },
  { step: 2, label: 'Connexion', objective: 'Définissez l’adresse e-mail et le mot de passe de connexion.' },
  { step: 3, label: 'Rôle et service', objective: 'Précisez les droits et le service de rattachement du compte.' },
]

const CREATE_STEP_FIELDS: Record<CreateStep, (keyof CreateDraft)[]> = {
  1: ['firstName', 'lastName'],
  2: ['email', 'password'],
  3: ['role', 'service'],
}

const createStepHeadingClass =
  'rounded-[var(--control-radius)] text-[15px] font-semibold tracking-[-0.01em] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none'

function stepForCreateErrors(errors: Record<string, string>): CreateStep | null {
  for (const step of [1, 2, 3] as CreateStep[]) {
    if (CREATE_STEP_FIELDS[step].some((field) => errors[field])) return step
  }
  return null
}

export function AdminAgentsView() {
  const { state, session, createStaffAccount, updateStaffAccount } = useApp()
  const [createOpen, setCreateOpen] = useState(false)
  const [createStep, setCreateStep] = useState<CreateStep>(1)
  const [draft, setDraft] = useState<CreateDraft>(() => emptyCreate())
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [creating, setCreating] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const createStepHeading = useRef<HTMLHeadingElement>(null)
  const previousCreateStep = useRef<CreateStep>(1)

  const [editing, setEditing] = useState<StaffAccount | null>(null)
  const [editRole, setEditRole] = useState<'agent' | 'admin'>('agent')
  const [editService, setEditService] = useState('')
  const [editError, setEditError] = useState('')
  const [editBusy, setEditBusy] = useState(false)

  const staff = useMemo(() => {
    if (!state) return []
    return state.accounts
      .filter((account): account is StaffAccount => account.role === 'agent' || account.role === 'admin')
      .slice()
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  }, [state])

  useEffect(() => {
    if (!createOpen) return
    if (previousCreateStep.current === createStep) return
    previousCreateStep.current = createStep
    createStepHeading.current?.focus()
  }, [createOpen, createStep])

  if (!state || !session) return <PageLoading label="Chargement des comptes agents" />

  const activeCount = staff.filter((account) => account.isActive).length
  const adminCount = staff.filter((account) => account.role === 'admin').length

  const openCreate = () => {
    setDraft(emptyCreate())
    setCreateStep(1)
    previousCreateStep.current = 1
    setErrors({})
    setFormError('')
    setCreateOpen(true)
  }

  const patch = <K extends keyof CreateDraft>(key: K, value: CreateDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    if (formError) setFormError('')
    if (errors[key]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[key as string]
        return next
      })
    }
  }

  const validateCreateStep = (target: CreateStep, source: CreateDraft) => {
    const parsed = staffAccountInputSchema.safeParse(source)
    const allErrors = parsed.success ? {} : zodFieldErrors(parsed.error)
    const relevant: Record<string, string> = {}
    for (const field of CREATE_STEP_FIELDS[target]) {
      if (allErrors[field]) relevant[field] = allErrors[field]
    }
    return relevant
  }

  const goNextCreate = () => {
    if (createStep >= 3) return
    setFormError('')
    const relevant = validateCreateStep(createStep, draft)
    setErrors((current) => ({ ...current, ...relevant }))
    if (Object.keys(relevant).length > 0) {
      setFormError('Complétez les informations de cette étape avant de continuer.')
      return
    }
    setCreateStep((createStep + 1) as CreateStep)
  }

  const goPreviousCreate = () => {
    setFormError('')
    if (createStep > 1) setCreateStep((createStep - 1) as CreateStep)
  }

  const submitCreate = async (event: FormEvent) => {
    event.preventDefault()
    setFormError('')
    const parsed = staffAccountInputSchema.safeParse(draft)
    if (parsed.success) {
      setErrors({})
    } else {
      const next = zodFieldErrors(parsed.error)
      setErrors(next)
      const message = parsed.error.issues[0]?.message ?? 'Vérifiez les informations du compte.'
      setFormError(message)
      const target = stepForCreateErrors(next)
      if (target) setCreateStep(target)
      return
    }
    setCreating(true)
    const result = await createStaffAccount({ ...draft, email: draft.email.trim().toLowerCase() })
    setCreating(false)
    if (!result.ok) {
      const nextErrors = result.fieldErrors ?? {}
      setErrors(nextErrors)
      setFormError(result.error)
      const target = stepForCreateErrors(nextErrors)
      if (target) setCreateStep(target)
      return
    }
    toast.success('Compte agent créé', {
      description: `${result.value.account.firstName} ${result.value.account.lastName} peut se connecter sur /connexion/agent avec l’adresse ${result.value.account.email}.`,
    })
    setCreateOpen(false)
  }

  const toggleActive = async (account: StaffAccount) => {
    setTogglingId(account.id)
    const result = await updateStaffAccount(account.id, { isActive: !account.isActive })
    setTogglingId(null)
    if (!result.ok) {
      toast.error('Modification impossible', { description: result.error })
      return
    }
    toast.success(result.value.account.isActive ? 'Compte réactivé' : 'Compte désactivé', {
      description: result.value.account.isActive
        ? `${result.value.account.firstName} ${result.value.account.lastName} peut de nouveau accéder au back-office.`
        : `${result.value.account.firstName} ${result.value.account.lastName} ne peut plus se connecter ni agir dans le back-office.`,
    })
  }

  const openEdit = (account: StaffAccount) => {
    setEditing(account)
    setEditRole(account.role)
    setEditService(account.service)
    setEditError('')
  }

  const submitEdit = async () => {
    if (!editing) return
    setEditError('')
    if (editService.trim().length < 3) {
      setEditError('Indiquez le service de rattachement (3 caractères minimum).')
      return
    }
    setEditBusy(true)
    const result = await updateStaffAccount(editing.id, { role: editRole, service: editService })
    setEditBusy(false)
    if (!result.ok) {
      setEditError(result.error)
      return
    }
    toast.success('Compte mis à jour', {
      description: `${result.value.account.firstName} ${result.value.account.lastName} · ${ROLE_LABELS[result.value.account.role]} · ${result.value.account.service}`,
    })
    setEditing(null)
  }

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow="Administration · Comptes"
        title="Comptes agents et administrateurs"
        description="Créez des comptes agents ou administrateurs, ajustez leur rôle ou leur service et activez ou désactivez leur accès au back-office. Les mots de passe restent stockés localement dans ce navigateur."
      >
        <Button onClick={openCreate} className={primaryButtonClass}>
          <Plus className="size-4" />
          Nouveau compte
        </Button>
      </PageLead>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Comptes back-office" value={String(staff.length)} />
        <StatCard label="Comptes actifs" value={String(activeCount)} />
        <StatCard label="Administrateurs" value={String(adminCount)} />
      </div>

      <div className="flex flex-col gap-3.5">
        {staff.map((account) => {
          const isSelf = account.id === session.userId
          const handled = state.requests.filter((request) => request.assignedAgentId === account.id).length
          return (
            <Panel key={account.id} className={`p-5 ${account.isActive ? '' : 'opacity-85'}`}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex min-w-0 items-start gap-3.5">
                  <span
                    aria-hidden
                    className={`grid size-12 shrink-0 place-items-center rounded-[var(--control-radius)] text-[14px] font-bold ${
                      account.isActive
                        ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                        : 'bg-[var(--soft-strong)] text-[var(--muted)]'
                    }`}
                  >
                    {initialsOf(account.firstName, account.lastName)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[16px] leading-snug font-semibold tracking-[-0.01em]">
                        {account.firstName} {account.lastName}
                      </h2>
                      {isSelf ? <StatusPill tone="accent">Vous</StatusPill> : null}
                      <StatusPill tone={account.isActive ? 'success' : 'muted'}>
                        {account.isActive ? 'Actif' : 'Désactivé'}
                      </StatusPill>
                    </div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-[var(--muted)]">
                      <Mail className="size-3.5 shrink-0" />
                      <span className="min-w-0 truncate">{account.email}</span>
                    </p>
                    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-[12px]">
                      <div>
                        <dt className="inline text-[var(--muted)]">Rôle : </dt>
                        <dd className="inline font-semibold text-[var(--ink)]">{ROLE_LABELS[account.role]}</dd>
                      </div>
                      <div>
                        <dt className="inline text-[var(--muted)]">Service : </dt>
                        <dd className="inline font-medium text-[var(--ink)]">{account.service}</dd>
                      </div>
                      <div>
                        <dt className="inline text-[var(--muted)]">Dossiers suivis : </dt>
                        <dd className="inline font-semibold text-[var(--ink)] tabular-nums">{handled}</dd>
                      </div>
                      <div>
                        <dt className="inline text-[var(--muted)]">Créé le : </dt>
                        <dd className="inline font-medium text-[var(--ink)]">{formatDateTime(account.createdAt)}</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2.5 lg:items-end">
                  <Button
                    onClick={() => openEdit(account)}
                    className={`${secondaryButtonClass} dec-btn-sm`}
                  >
                    <Pencil className="size-3.5" />
                    Modifier rôle et service
                  </Button>
                  <div className="max-w-[290px]">
                    <Switch
                      size="sm"
                      checked={account.isActive}
                      disabled={isSelf || togglingId === account.id}
                      onChange={() => void toggleActive(account)}
                      label={account.isActive ? 'Accès autorisé' : 'Accès désactivé'}
                      description={
                        isSelf
                          ? 'Vous ne pouvez pas désactiver votre propre compte.'
                          : account.isActive
                            ? 'Le compte peut se connecter et traiter les demandes.'
                            : 'Connexion refusée et actions bloquées.'
                      }
                    />
                  </div>
                </div>
              </div>
            </Panel>
          )
        })}
      </div>

        <Panel className="p-4 sm:p-5">
          <InfoNote>
            <span className="flex items-start gap-2.5">
              <Info className="mt-0.5 size-4 shrink-0 text-[var(--brand-ink)]" />
              <span>
                Un administrateur ne peut ni se désactiver ni retirer ses propres droits : il faut passer par un autre compte
                administrateur.
              </span>
            </span>
          </InfoNote>
          <p className="mt-3 flex items-start gap-2.5 px-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
            <Check className="mt-0.5 size-4 shrink-0 text-[var(--brand-ink)]" />
            <span>
              Toute création, modification de rôle, de service ou d’activation est tracée dans le journal d’audit avec
              l’auteur et l’horodatage.
            </span>
          </p>
        </Panel>

      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          if (!open) {
            setErrors({})
            setFormError('')
          }
          setCreateOpen(open)
        }}
      >
        <DialogContent size="lg">
          <DialogTitle>Créer un compte back-office</DialogTitle>
          <DialogDescription>
            Le compte est immédiatement actif et peut se connecter sur la page de connexion agent avec l’adresse et le mot
            de passe définis ci-dessous. Aucun e-mail réel n’est envoyé.
          </DialogDescription>
          <form onSubmit={(event) => void submitCreate(event)} className="mt-4 flex flex-col gap-3.5" noValidate>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <p className="text-[11.5px] font-semibold tracking-[0.12em] text-[var(--brand-ink)] uppercase">
                  Étape {createStep} sur {CREATE_STEPS.length}
                </p>
                <p className="text-[11.5px] font-medium text-[var(--muted)] tabular-nums">
                  {Math.round((createStep / CREATE_STEPS.length) * 100)} %
                </p>
              </div>
              <StepRail
                className="mt-3"
                steps={CREATE_STEPS.map((item) => item.label)}
                current={createStep}
                label="Étapes de la création du compte"
              />
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--muted)]">
                <span className="font-semibold text-[var(--ink)]">{CREATE_STEPS[createStep - 1].label} :</span>{' '}
                {CREATE_STEPS[createStep - 1].objective}
              </p>
            </div>

            {formError ? (
              <p role="alert" className="flex items-start gap-2 rounded-[var(--control-radius)] border border-[var(--danger-line)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-[12.5px] leading-relaxed font-medium text-[var(--danger-ink)]">
                <CircleAlert className="mt-0.5 size-4 shrink-0" />
                {formError}
              </p>
            ) : null}

            <div key={createStep} className="dec-step-enter flex flex-col gap-3.5">
              <h3 ref={createStepHeading} tabIndex={-1} className={createStepHeadingClass}>
                {createStep === 1
                  ? 'Identité du compte'
                  : createStep === 2
                    ? 'Identifiants de connexion'
                    : 'Rôle et service de rattachement'}
              </h3>

              {createStep === 1 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="agent-first" className="dec-label">Prénom</label>
                    <TextField
                      id="agent-first"
                      name="agent-first"
                      type="text"
                      size="sm"
                      value={draft.firstName}
                      onValueChange={(value) => patch('firstName', value)}
                      placeholder="Ex. : Bénédicte"
                      clearLabel="Effacer le prénom"
                      className="w-full"
                    />
                    {errors.firstName ? <p className="dec-error">{errors.firstName}</p> : null}
                  </div>
                  <div>
                    <label htmlFor="agent-last" className="dec-label">Nom</label>
                    <TextField
                      id="agent-last"
                      name="agent-last"
                      type="text"
                      size="sm"
                      value={draft.lastName}
                      onValueChange={(value) => patch('lastName', value)}
                      placeholder="Ex. : HOUNSOU"
                      clearLabel="Effacer le nom"
                      className="w-full"
                    />
                    {errors.lastName ? <p className="dec-error">{errors.lastName}</p> : null}
                  </div>
                </div>
              ) : null}

              {createStep === 2 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="agent-email" className="dec-label">Adresse e-mail professionnelle</label>
                    <TextField
                      id="agent-email"
                      name="agent-email"
                      type="email"
                      size="sm"
                      value={draft.email}
                      onValueChange={(value) => patch('email', value)}
                      placeholder="prenom.nom@decfast.bj"
                      clearLabel="Effacer l’adresse"
                      className="w-full"
                    />
                    {errors.email ? <p className="dec-error">{errors.email}</p> : null}
                  </div>
                  <div>
                    <label htmlFor="agent-password" className="dec-label">Mot de passe (8 caractères minimum)</label>
                    <TextField
                      id="agent-password"
                      name="agent-password"
                      type="text"
                      autoComplete="new-password"
                      size="sm"
                      value={draft.password}
                      onValueChange={(value) => patch('password', value)}
                      placeholder="Mot de passe"
                      clearLabel="Effacer le mot de passe"
                      className="w-full"
                    />
                    {errors.password ? <p className="dec-error">{errors.password}</p> : null}
                  </div>
                  <div className="self-end">
                    <p className="rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-3.5 py-2.5 text-[12px] leading-relaxed text-[var(--muted)]">
                      Le mot de passe est stocké uniquement dans ce navigateur de démonstration. Aucun e-mail réel n’est
                      envoyé au compte créé.
                    </p>
                  </div>
                </div>
              ) : null}

              {createStep === 3 ? (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <SelectField
                        label="Rôle"
                        options={ROLE_OPTIONS}
                        value={draft.role}
                        onValueChange={(value) => patch('role', (value ?? 'agent') as 'agent' | 'admin')}
                        className="w-full"
                      />
                      {errors.role ? <p className="dec-error">{errors.role}</p> : null}
                    </div>
                    <div>
                      <label htmlFor="agent-service" className="dec-label">Service de rattachement</label>
                      <TextField
                        id="agent-service"
                        name="agent-service"
                        type="text"
                        size="sm"
                        value={draft.service}
                        onValueChange={(value) => patch('service', value)}
                        placeholder="Ex. : Service des diplômes"
                        clearLabel="Effacer le service"
                        className="w-full"
                      />
                      {errors.service ? <p className="dec-error">{errors.service}</p> : null}
                    </div>
                  </div>
                  <div className="rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-3.5 py-3 text-[12px] leading-relaxed">
                    <p className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                      <CircleCheck className="size-3.5 text-[var(--brand)]" aria-hidden />
                      Récapitulatif
                    </p>
                    <p className="mt-1 text-[var(--muted)]">
                      {draft.firstName.trim() || 'Prénom'} {draft.lastName.trim() || 'Nom'} ·{' '}
                      {draft.email.trim() || 'adresse e-mail à définir'}
                    </p>
                    <p className="text-[var(--muted)]">
                      {ROLE_LABELS[draft.role]} · {draft.service.trim() || 'service à préciser'}
                    </p>
                  </div>
                  <InfoNote>
                    L’administrateur accède à tout le back-office. L’agent traite les demandes, vérifie les pièces et commente,
                    sans accès aux comptes, aux paramètres ni au journal d’audit.
                  </InfoNote>
                </>
              ) : null}
            </div>

            <DialogFooter stack={false} className="mt-1">
              <DialogClose type="button" variant="quiet">
                Annuler
              </DialogClose>
              {createStep > 1 ? (
                <Button type="button" onClick={goPreviousCreate} className={secondaryButtonClass}>
                  <ArrowLeft className="size-4" />
                  Retour
                </Button>
              ) : null}
              {createStep < 3 ? (
                <Button type="button" onClick={goNextCreate} className={primaryButtonClass}>
                  Continuer
                  <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={creating} className={primaryButtonClass}>
                  {creating ? 'Création' : 'Créer le compte'}
                </Button>
              )}
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open && !editBusy) setEditing(null)
        }}
      >
        <DialogContent size="md">
          <DialogTitle>Modifier le compte agent</DialogTitle>
          <DialogDescription>
            {editing
              ? `${editing.firstName} ${editing.lastName} · ${editing.email}`
              : ''}
            . Le rôle détermine les permissions effectives dans le back-office.
          </DialogDescription>
          <div className="mt-4 flex flex-col gap-3.5">
            <SelectField
              label="Rôle"
              options={ROLE_OPTIONS}
              value={editRole}
              onValueChange={(value) => setEditRole((value ?? 'agent') as 'agent' | 'admin')}
              className="w-full"
            />
            <div>
              <label htmlFor="agent-edit-service" className="dec-label">Service de rattachement</label>
              <TextField
                id="agent-edit-service"
                name="agent-edit-service"
                type="text"
                size="sm"
                value={editService}
                onValueChange={(value) => {
                  setEditService(value)
                  if (editError) setEditError('')
                }}
                placeholder="Service de rattachement"
                clearLabel="Effacer le service"
                className="w-full"
              />
            </div>
            {editing?.id === session.userId ? (
              <InfoNote>
                Vous modifiez votre propre compte : le rôle administrateur ne peut pas être retiré.
              </InfoNote>
            ) : null}
            {editError ? (
              <p role="alert" className="flex items-start gap-2 rounded-[var(--control-radius)] border border-[var(--danger-line)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-[12.5px] leading-relaxed font-medium text-[var(--danger-ink)]">
                <CircleAlert className="mt-0.5 size-4 shrink-0" />
                {editError}
              </p>
            ) : null}
          </div>
          <DialogFooter stack={false}>
            <DialogClose type="button" variant="quiet" disabled={editBusy} onClick={() => setEditing(null)}>
              Annuler
            </DialogClose>
            <Button
              disabled={editBusy}
              onClick={() => void submitEdit()}
              className={primaryButtonClass}
            >
              <Users className="size-4" />
              {editBusy ? 'Enregistrement' : 'Enregistrer les modifications'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
