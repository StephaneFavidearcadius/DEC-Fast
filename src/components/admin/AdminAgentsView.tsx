'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  AlertCircleIcon,
  Edit02Icon,
  InformationCircleIcon,
  Mail01Icon,
  Tick02Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { useMemo, useState, type FormEvent } from 'react'

import { Switch } from '@/components/liquid-glass/controls/Switch'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { toast } from '@/components/liquid-glass/glass-toast'
import { PageLead, PageLoading, Panel, StatusPill, primaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { formatDateTime, initialsOf } from '@/lib/decfast/format'
import { ROLE_LABELS } from '@/lib/decfast/permissions'
import { STAFF_DEMO_PASSWORD } from '@/lib/decfast/seed'
import type { StaffAccount } from '@/lib/decfast/types'
import { staffAccountInputSchema, zodFieldErrors } from '@/lib/decfast/validation'

const labelClass = 'mb-1.5 block px-1 text-[12px] font-semibold text-[var(--ink)]'
const inputClass =
  'h-10 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[13px] text-[var(--ink)] placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none'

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

export function AdminAgentsView() {
  const { state, session, theme, createStaffAccount, updateStaffAccount } = useApp()
  const [createOpen, setCreateOpen] = useState(false)
  const [draft, setDraft] = useState<CreateDraft>(() => emptyCreate())
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [creating, setCreating] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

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

  if (!state || !session) return <PageLoading label="Chargement des comptes agents" />

  const activeCount = staff.filter((account) => account.isActive).length
  const adminCount = staff.filter((account) => account.role === 'admin').length

  const openCreate = () => {
    setDraft(emptyCreate())
    setErrors({})
    setFormError('')
    setCreateOpen(true)
  }

  const patch = <K extends keyof CreateDraft>(key: K, value: CreateDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    if (errors[key]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[key as string]
        return next
      })
    }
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
      return
    }
    setCreating(true)
    const result = await createStaffAccount({ ...draft, email: draft.email.trim().toLowerCase() })
    setCreating(false)
    if (!result.ok) {
      setErrors(result.fieldErrors ?? {})
      setFormError(result.error)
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
        description="Créez des comptes de démonstration, ajustez leur rôle ou leur service et activez ou désactivez leur accès au back-office. Les mots de passe restent stockés localement dans ce navigateur, sans aucune valeur de production."
      >
        <button type="button" onClick={openCreate} className={`${primaryButtonClass} h-11 px-5`}>
          <HugeiconsIcon icon={Add01Icon} className="size-4" />
          Nouveau compte
        </button>
      </PageLead>

      <div className="grid gap-4 sm:grid-cols-3">
        <Panel className="p-4">
          <p className="text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Comptes back-office</p>
          <p className="mt-1 text-[26px] leading-none font-semibold tabular-nums">{staff.length}</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Comptes actifs</p>
          <p className="mt-1 text-[26px] leading-none font-semibold tabular-nums text-[var(--brand-ink)]">{activeCount}</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">Administrateurs</p>
          <p className="mt-1 text-[26px] leading-none font-semibold tabular-nums">{adminCount}</p>
        </Panel>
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
                    className={`grid size-12 shrink-0 place-items-center rounded-2xl text-[14px] font-bold ${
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
                      <HugeiconsIcon icon={Mail01Icon} className="size-3.5 shrink-0" />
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
                  <button
                    type="button"
                    onClick={() => openEdit(account)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-[12.5px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                  >
                    <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                    Modifier rôle et service
                  </button>
                  <div className="max-w-[290px]">
                    <Switch
                      theme={theme}
                      color="#2563EB"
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
        <p className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
          <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-4 shrink-0 text-[var(--brand-ink)]" />
          <span>
            <span className="font-semibold text-[var(--ink)]">Comptes de démonstration fournis :</span> un agent
            (<span className="font-mono">agent@decfast.demo</span>) et un administrateur (
            <span className="font-mono">admin@decfast.demo</span>), mot de passe commun{' '}
            <span className="font-mono">{STAFF_DEMO_PASSWORD}</span>. Un administrateur ne peut ni se désactiver ni retirer
            ses propres droits : il faut passer par un autre compte administrateur.
          </span>
        </p>
        <p className="mt-2 flex items-start gap-2.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
          <HugeiconsIcon icon={Tick02Icon} className="mt-0.5 size-4 shrink-0 text-[var(--brand-ink)]" />
          <span>
            Toute création, modification de rôle, de service ou d’activation est tracée dans le journal d’audit avec
            l’auteur et l’horodatage.
          </span>
        </p>
      </Panel>

      <GlassDialog
        open={createOpen}
        onOpenChange={(open) => {
          if (!open) {
            setErrors({})
            setFormError('')
          }
          setCreateOpen(open)
        }}
      >
        <GlassDialogContent className="!w-[min(36rem,calc(100vw-2rem))] !overflow-y-auto">
          <GlassDialogTitle>Créer un compte back-office</GlassDialogTitle>
          <GlassDialogDescription>
            Le compte est immédiatement actif et peut se connecter sur la page de connexion agent avec l’adresse et le mot
            de passe définis ci-dessous. Aucun e-mail réel n’est envoyé.
          </GlassDialogDescription>
          <form onSubmit={(event) => void submitCreate(event)} className="mt-3 flex flex-col gap-3.5" noValidate>
            {formError ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed font-medium text-red-800 dark:text-red-200"
              >
                <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
                {formError}
              </p>
            ) : null}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="agent-first" className={labelClass}>Prénom</label>
                <GlassInput
                  name="agent-first"
                  type="text"
                  size="sm"
                  value={draft.firstName}
                  onValueChange={(value) => patch('firstName', value)}
                  placeholder="Ex. : Bénédicte"
                  clearLabel="Effacer le prénom"
                  className="w-full"
                />
                {errors.firstName ? <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.firstName}</p> : null}
              </div>
              <div>
                <label htmlFor="agent-last" className={labelClass}>Nom</label>
                <GlassInput
                  name="agent-last"
                  type="text"
                  size="sm"
                  value={draft.lastName}
                  onValueChange={(value) => patch('lastName', value)}
                  placeholder="Ex. : HOUNSOU"
                  clearLabel="Effacer le nom"
                  className="w-full"
                />
                {errors.lastName ? <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.lastName}</p> : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="agent-email" className={labelClass}>Adresse e-mail professionnelle (fictive)</label>
                <GlassInput
                  name="agent-email"
                  type="email"
                  size="sm"
                  value={draft.email}
                  onValueChange={(value) => patch('email', value)}
                  placeholder="prenom.nom@decfast.demo"
                  clearLabel="Effacer l’adresse"
                  className="w-full"
                />
                {errors.email ? <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.email}</p> : null}
              </div>
              <div>
                <label htmlFor="agent-password" className={labelClass}>Mot de passe (8 caractères minimum)</label>
                <input
                  id="agent-password"
                  name="agent-password"
                  type="text"
                  autoComplete="new-password"
                  value={draft.password}
                  onChange={(event) => patch('password', event.target.value)}
                  placeholder="Mot de passe de démonstration"
                  className={inputClass}
                />
                {errors.password ? <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.password}</p> : null}
              </div>
              <div>
                <label htmlFor="agent-role" className={labelClass}>Rôle</label>
                <select
                  id="agent-role"
                  value={draft.role}
                  onChange={(event) => patch('role', event.target.value as 'agent' | 'admin')}
                  className={inputClass}
                >
                  {ROLE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.role ? <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.role}</p> : null}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="agent-service" className={labelClass}>Service de rattachement</label>
                <GlassInput
                  name="agent-service"
                  type="text"
                  size="sm"
                  value={draft.service}
                  onValueChange={(value) => patch('service', value)}
                  placeholder="Ex. : Service des diplômes (démonstration)"
                  clearLabel="Effacer le service"
                  className="w-full"
                />
                {errors.service ? <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.service}</p> : null}
              </div>
            </div>
            <p className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-3.5 py-2.5 text-[12px] leading-relaxed text-[var(--muted)]">
              L’administrateur accède à tout le back-office. L’agent traite les demandes, vérifie les pièces et commente,
              sans accès aux comptes, aux paramètres ni au journal d’audit.
            </p>
            <GlassDialogFooter stack={false} className="mt-1">
              <GlassDialogClose type="button" variant="quiet">
                Annuler
              </GlassDialogClose>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--brand)] bg-[var(--brand)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-deep)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                {creating ? 'Création' : 'Créer le compte'}
              </button>
            </GlassDialogFooter>
          </form>
        </GlassDialogContent>
      </GlassDialog>

      <GlassDialog
        open={Boolean(editing)}
        onOpenChange={(open) => {
          if (!open && !editBusy) setEditing(null)
        }}
      >
        <GlassDialogContent className="!w-[min(32rem,calc(100vw-2rem))]">
          <GlassDialogTitle>Modifier le compte agent</GlassDialogTitle>
          <GlassDialogDescription>
            {editing
              ? `${editing.firstName} ${editing.lastName} · ${editing.email}`
              : ''}
            . Le rôle détermine les permissions effectives dans le back-office.
          </GlassDialogDescription>
          <div className="mt-3 flex flex-col gap-3.5">
            <div>
              <label htmlFor="agent-edit-role" className={labelClass}>Rôle</label>
              <select
                id="agent-edit-role"
                value={editRole}
                onChange={(event) => setEditRole(event.target.value as 'agent' | 'admin')}
                className={inputClass}
              >
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="agent-edit-service" className={labelClass}>Service de rattachement</label>
              <GlassInput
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
              <p className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-3.5 py-2.5 text-[12px] leading-relaxed text-[var(--muted)]">
                Vous modifiez votre propre compte : le rôle administrateur ne peut pas être retiré.
              </p>
            ) : null}
            {editError ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-[12.5px] leading-relaxed font-medium text-red-800 dark:text-red-200"
              >
                <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
                {editError}
              </p>
            ) : null}
          </div>
          <GlassDialogFooter stack={false}>
            <GlassDialogClose type="button" variant="quiet" disabled={editBusy} onClick={() => setEditing(null)}>
              Annuler
            </GlassDialogClose>
            <button
              type="button"
              disabled={editBusy}
              onClick={() => void submitEdit()}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--brand)] bg-[var(--brand)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-deep)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              <HugeiconsIcon icon={UserGroupIcon} className="size-4" />
              {editBusy ? 'Enregistrement' : 'Enregistrer les modifications'}
            </button>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  )
}
