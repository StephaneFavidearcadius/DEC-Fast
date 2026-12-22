'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  InformationCircleIcon,
  Refresh01Icon,
  Settings02Icon,
} from '@hugeicons/core-free-icons'
import { useEffect, useState, type FormEvent } from 'react'

import { Checkbox } from '@/components/liquid-glass/controls/Checkbox'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import { toast } from '@/components/liquid-glass/glass-toast'
import { PageLead, PageLoading, Panel, StatusPill, primaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { CITIZEN_DEMO_NPIS, DEMO_OTP_CODE, STAFF_DEMO_PASSWORD } from '@/lib/decfast/seed'
import type { AppSettings } from '@/lib/decfast/types'
import { ALLOWED_EXTENSIONS, settingsSchema, zodFieldErrors } from '@/lib/decfast/validation'

const EXTENSION_LABELS: Record<(typeof ALLOWED_EXTENSIONS)[number], string> = {
  pdf: 'PDF (.pdf)',
  jpg: 'Image JPG (.jpg)',
  jpeg: 'Image JPEG (.jpeg)',
  png: 'Image PNG (.png)',
}

const labelClass = 'mb-1.5 block px-1 text-[12px] font-semibold text-[var(--ink)]'
const inputClass =
  'h-10 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[13px] text-[var(--ink)] placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none'
const areaClass =
  'w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2 text-[13px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--faint)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none'

type SettingsDraft = {
  demoOtpCode: string
  otpValidityMinutes: string
  maxFileSizeMb: string
  allowedExtensions: string[]
  referencePrefix: string
  demoNotice: string
}

function draftFromSettings(settings: AppSettings): SettingsDraft {
  return {
    demoOtpCode: settings.demoOtpCode,
    otpValidityMinutes: String(settings.otpValidityMinutes),
    maxFileSizeMb: String(settings.maxFileSizeMb),
    allowedExtensions: [...settings.allowedExtensions],
    referencePrefix: settings.referencePrefix,
    demoNotice: settings.demoNotice,
  }
}

export function AdminSettingsView() {
  const { state, session, theme, updateSettings, resetDemo } = useApp()
  const [draft, setDraft] = useState<SettingsDraft | null>(() => (state ? draftFromSettings(state.settings) : null))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)

  const settingsStamp = state?.settings ? JSON.stringify(state.settings) : ''
  useEffect(() => {
    if (state?.settings) setDraft(draftFromSettings(state.settings))
  }, [settingsStamp])

  if (!state || !draft || !session) return <PageLoading label="Chargement des paramètres" />

  const me = state.accounts.find((account) => account.id === session.userId)
  const persisted = draftFromSettings(state.settings)
  const dirty = JSON.stringify(draft) !== JSON.stringify(persisted)

  const patch = <K extends keyof SettingsDraft>(key: K, value: SettingsDraft[K]) => {
    setDraft((current) => (current ? { ...current, [key]: value } : current))
    if (errors[key]) {
      setErrors((current) => {
        const next = { ...current }
        delete next[key as string]
        return next
      })
    }
    if (formError) setFormError('')
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setFormError('')
    const raw = {
      demoOtpCode: draft.demoOtpCode,
      otpValidityMinutes: draft.otpValidityMinutes,
      maxFileSizeMb: draft.maxFileSizeMb,
      allowedExtensions: draft.allowedExtensions,
      referencePrefix: draft.referencePrefix,
      demoNotice: draft.demoNotice,
    }
    const parsed = settingsSchema.safeParse(raw)
    if (parsed.success) {
      setErrors({})
    } else {
      setErrors(zodFieldErrors(parsed.error))
      const message = parsed.error.issues[0]?.message ?? 'Vérifiez les paramètres.'
      setFormError(message)
      return
    }
    setSaving(true)
    const result = await updateSettings(parsed.data)
    setSaving(false)
    if (!result.ok) {
      setErrors(result.fieldErrors ?? {})
      setFormError(result.error)
      return
    }
    toast.success('Paramètres enregistrés', {
      description: 'Les nouvelles valeurs s’appliquent immédiatement aux prochaines connexions et demandes de démonstration.',
    })
  }

  const confirmReset = () => {
    resetDemo()
    setResetOpen(false)
    toast.success('Démonstration réinitialisée', {
      description: 'Toutes les données locales ont été remises à leur état initial. Reconnectez-vous pour continuer.',
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow="Administration · Configuration"
        title="Paramètres de la démonstration"
        description="Réglez le code OTP de test, la durée de validité, les formats et la taille des pièces acceptées, le préfixe des références et la mention de démonstration. Ces réglages sont stockés uniquement dans ce navigateur."
      >
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-red-600 bg-[var(--surface)] px-5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-500/10 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none dark:border-red-400 dark:text-red-300"
        >
          <HugeiconsIcon icon={Refresh01Icon} className="size-4" />
          Réinitialiser la démonstration
        </button>
      </PageLead>

      <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-5" noValidate>
        {formError ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[13px] leading-relaxed font-medium text-red-800 dark:text-red-200"
          >
            <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
            {formError}
          </p>
        ) : null}

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          <div className="flex min-w-0 flex-col gap-5">
            <Panel className="p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
                <HugeiconsIcon icon={Settings02Icon} className="size-4 text-[var(--brand-ink)]" />
                Authentification citoyen de démonstration
              </h2>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Aucun SMS n’est envoyé. Le code affiché sur la page de connexion citoyen est celui défini ici.
              </p>
              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="set-otp" className={labelClass}>Code OTP de test (6 chiffres)</label>
                  <input
                    id="set-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={draft.demoOtpCode}
                    onChange={(event) => patch('demoOtpCode', event.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder={DEMO_OTP_CODE}
                    aria-invalid={errors.demoOtpCode ? true : undefined}
                    className={`${inputClass} font-mono tracking-[0.2em]`}
                  />
                  {errors.demoOtpCode ? (
                    <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.demoOtpCode}</p>
                  ) : (
                    <p className="mt-1.5 px-1 text-[11.5px] text-[var(--muted)]">Valeur d’origine : {DEMO_OTP_CODE}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="set-validity" className={labelClass}>Durée de validité du code (minutes)</label>
                  <input
                    id="set-validity"
                    type="number"
                    min={1}
                    max={30}
                    value={draft.otpValidityMinutes}
                    onChange={(event) => patch('otpValidityMinutes', event.target.value)}
                    aria-invalid={errors.otpValidityMinutes ? true : undefined}
                    className={inputClass}
                  />
                  {errors.otpValidityMinutes ? (
                    <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.otpValidityMinutes}</p>
                  ) : (
                    <p className="mt-1.5 px-1 text-[11.5px] text-[var(--muted)]">Entre 1 et 30 minutes. Au-delà, le code expire.</p>
                  )}
                </div>
              </div>
            </Panel>

            <Panel className="p-5 sm:p-6">
              <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Pièces justificatives et références</h2>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Ces règles s’appliquent aux nouvelles demandes et aux pièces ajoutées ou remplacées ensuite. Les pièces déjà
                déposées restent consultables.
              </p>
              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="set-size" className={labelClass}>Taille maximale par fichier (Mo)</label>
                  <input
                    id="set-size"
                    type="number"
                    min={1}
                    max={20}
                    value={draft.maxFileSizeMb}
                    onChange={(event) => patch('maxFileSizeMb', event.target.value)}
                    aria-invalid={errors.maxFileSizeMb ? true : undefined}
                    className={inputClass}
                  />
                  {errors.maxFileSizeMb ? (
                    <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.maxFileSizeMb}</p>
                  ) : (
                    <p className="mt-1.5 px-1 text-[11.5px] text-[var(--muted)]">Entre 1 et 20 Mo.</p>
                  )}
                </div>
                <div>
                  <label htmlFor="set-prefix" className={labelClass}>Préfixe des références de demande</label>
                  <input
                    id="set-prefix"
                    type="text"
                    value={draft.referencePrefix}
                    onChange={(event) => patch('referencePrefix', event.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6))}
                    placeholder="DEC"
                    aria-invalid={errors.referencePrefix ? true : undefined}
                    className={`${inputClass} font-mono tracking-[0.08em]`}
                  />
                  {errors.referencePrefix ? (
                    <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.referencePrefix}</p>
                  ) : (
                    <p className="mt-1.5 px-1 text-[11.5px] text-[var(--muted)]">
                      2 à 6 lettres majuscules. Exemple : {draft.referencePrefix || 'DEC'}-2026-000042.
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <p className={labelClass}>Extensions acceptées</p>
                  <div className="flex flex-wrap gap-x-6 gap-y-2.5 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
                    {ALLOWED_EXTENSIONS.map((extension) => (
                      <Checkbox
                        key={extension}
                        theme={theme}
                        color="#2563EB"
                        size="sm"
                        checked={draft.allowedExtensions.includes(extension)}
                        onChange={(checked) =>
                          patch(
                            'allowedExtensions',
                            checked
                              ? [...draft.allowedExtensions, extension]
                              : draft.allowedExtensions.filter((item) => item !== extension),
                          )
                        }
                        label={EXTENSION_LABELS[extension]}
                      />
                    ))}
                  </div>
                  {errors.allowedExtensions ? (
                    <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.allowedExtensions}</p>
                  ) : null}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="set-notice" className={labelClass}>Mention de démonstration (PDF, pages publiques)</label>
                  <textarea
                    id="set-notice"
                    rows={2}
                    value={draft.demoNotice}
                    onChange={(event) => patch('demoNotice', event.target.value)}
                    placeholder="DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE"
                    aria-invalid={errors.demoNotice ? true : undefined}
                    className={areaClass}
                  />
                  {errors.demoNotice ? (
                    <p className="mt-1.5 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{errors.demoNotice}</p>
                  ) : (
                    <p className="mt-1.5 px-1 text-[11.5px] leading-relaxed text-[var(--muted)]">
                      10 à 160 caractères. Cette mention figure sur les PDF de démonstration et les écrans de vérification.
                    </p>
                  )}
                </div>
              </div>
            </Panel>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] text-[var(--muted)]">
                {dirty ? 'Des modifications ne sont pas encore enregistrées.' : 'Tous les paramètres affichés sont enregistrés.'}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!dirty || saving}
                  onClick={() => {
                    setDraft(draftFromSettings(state.settings))
                    setErrors({})
                    setFormError('')
                  }}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Annuler les modifications
                </button>
                <button type="submit" disabled={!dirty || saving} className={primaryButtonClass}>
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
                  {saving ? 'Enregistrement' : 'Enregistrer les paramètres'}
                </button>
              </div>
            </div>
          </div>

          <aside className="flex min-w-0 flex-col gap-5">
            <Panel className="p-5 sm:p-6">
              <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Accès de démonstration</h2>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Comptes fictifs fournis pour parcourir la démonstration.
              </p>

              <div className="mt-4">
                <p className="text-[11px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">Espace citoyen</p>
                <ul className="mt-2 flex flex-col gap-2">
                  {CITIZEN_DEMO_NPIS.map((npi, index) => (
                    <li
                      key={npi}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3.5 py-2.5"
                    >
                      <span className="font-mono text-[12.5px] font-semibold tabular-nums">{npi}</span>
                      <span className="text-[11.5px] text-[var(--muted)]">
                        {index === 0 ? 'Awa KOFFI' : 'Kossi ADJOVI'} · OTP {state.settings.demoOtpCode}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4">
                <p className="text-[11px] font-semibold tracking-[0.1em] text-[var(--muted)] uppercase">Back-office</p>
                <ul className="mt-2 flex flex-col gap-2">
                  {state.accounts
                    .filter((account) => account.role === 'agent' || account.role === 'admin')
                    .map((account) => (
                      <li
                        key={account.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3.5 py-2.5"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-[12.5px] font-semibold">{account.email}</span>
                          <span className="block text-[11.5px] text-[var(--muted)]">
                            {account.firstName} {account.lastName}
                          </span>
                        </span>
                        <StatusPill tone={account.role === 'admin' ? 'accent' : 'muted'} dot={false}>
                          {account.role === 'admin' ? 'Administrateur' : 'Agent'}
                        </StatusPill>
                      </li>
                    ))}
                </ul>
                <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--muted)]">
                  Mot de passe initial des comptes fournis : <span className="font-mono font-semibold text-[var(--ink)]">{STAFF_DEMO_PASSWORD}</span>
                </p>
              </div>
            </Panel>

            <Panel className="p-5 sm:p-6">
              <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Données de la démonstration</h2>
              <dl className="mt-3 flex flex-col gap-2.5 text-[12.5px]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--muted)]">Demandes enregistrées</dt>
                  <dd className="font-semibold tabular-nums">{state.requests.length}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--muted)]">Types de documents</dt>
                  <dd className="font-semibold tabular-nums">{state.documentTypes.length}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--muted)]">Comptes (citoyens et agents)</dt>
                  <dd className="font-semibold tabular-nums">{state.accounts.length}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--muted)]">Entrées du journal d’audit</dt>
                  <dd className="font-semibold tabular-nums">{state.auditLogs.length}</dd>
                </div>
              </dl>
              {me ? (
                <p className="mt-3 text-[11.5px] leading-relaxed text-[var(--muted)]">
                  Session en cours : {me.firstName} {me.lastName}. La réinitialisation vous déconnectera.
                </p>
              ) : null}
            </Panel>

            <Panel className="p-5">
              <p className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[var(--muted)]">
                <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-4 shrink-0 text-[var(--brand-ink)]" />
                Toutes les données de cette démonstration sont fictives et limitées au stockage local de ce navigateur. Aucun
                paiement réel, aucun SMS et aucun document officiel ne sont produits.
              </p>
            </Panel>
          </aside>
        </div>
      </form>

      <GlassDialog
        open={resetOpen}
        onOpenChange={(open) => {
          if (!open) setResetOpen(false)
        }}
      >
        <GlassDialogContent className="!w-[min(32rem,calc(100vw-2rem))]">
          <span className="grid size-12 place-items-center rounded-2xl bg-red-500/15 text-red-600 dark:text-red-300">
            <HugeiconsIcon icon={Delete02Icon} className="size-5" />
          </span>
          <GlassDialogTitle>Réinitialiser toute la démonstration ?</GlassDialogTitle>
          <GlassDialogDescription>
            Toutes les demandes, pièces, documents émis, notifications, comptes créés, réglages et entrées d’audit stockés dans
            ce navigateur seront remplacés par les données de départ. Vous serez déconnecté et devrez vous reconnecter avec un
            compte de démonstration. Cette action est irréversible.
          </GlassDialogDescription>
          <GlassDialogFooter stack={false}>
            <GlassDialogClose type="button" variant="quiet" onClick={() => setResetOpen(false)}>
              Annuler
            </GlassDialogClose>
            <button
              type="button"
              onClick={confirmReset}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-red-700 bg-red-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <HugeiconsIcon icon={Refresh01Icon} className="size-4" />
              Réinitialiser et me déconnecter
            </button>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  )
}
