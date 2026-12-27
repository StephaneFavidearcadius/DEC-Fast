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

import { Button, Textarea } from '@/components/controls'
import { Checkbox } from '@/components/controls/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/controls/dialog'
import { TextField } from '@/components/controls/text-field'
import { toast } from '@/components/controls/toaster'
import {
  InfoNote,
  PageLead,
  PageLoading,
  Panel,
  dangerButtonClass,
  outlineDangerButtonClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { DEMO_OTP_CODE } from '@/lib/decfast/seed'
import type { AppSettings } from '@/lib/decfast/types'
import { ALLOWED_EXTENSIONS, settingsSchema, zodFieldErrors } from '@/lib/decfast/validation'

const EXTENSION_LABELS: Record<(typeof ALLOWED_EXTENSIONS)[number], string> = {
  pdf: 'PDF (.pdf)',
  jpg: 'Image JPG (.jpg)',
  jpeg: 'Image JPEG (.jpeg)',
  png: 'Image PNG (.png)',
}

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
  const { state, session, updateSettings, resetDemo } = useApp()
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
      description: 'Les nouvelles valeurs s’appliquent immédiatement aux prochaines connexions et demandes.',
    })
  }

  const confirmReset = () => {
    resetDemo()
    setResetOpen(false)
    toast.success('Données réinitialisées', {
      description: 'Toutes les données locales ont été remises à leur état initial. Reconnectez-vous pour continuer.',
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow="Administration · Configuration"
        title="Paramètres du service"
        description="Réglez le code OTP, la durée de validité, les formats et la taille des pièces acceptées, le préfixe des références et la mention légale. Ces réglages sont stockés uniquement dans ce navigateur."
      >
        <Button onClick={() => setResetOpen(true)} className={outlineDangerButtonClass}>
          <HugeiconsIcon icon={Refresh01Icon} className="size-4" />
          Réinitialiser les données
        </Button>
      </PageLead>

      <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-5" noValidate>
        {formError ? (
          <div role="alert">
            <InfoNote tone="danger">
              <span className="flex items-start gap-2 font-medium">
                <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
                {formError}
              </span>
            </InfoNote>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          <div className="flex min-w-0 flex-col gap-5">
            <Panel className="p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
                <HugeiconsIcon icon={Settings02Icon} className="size-4 text-[var(--brand-ink)]" />
                Authentification citoyen
              </h2>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Le code affiché sur la page de connexion citoyen est celui défini ici.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="set-otp" className="dec-label">Code OTP (6 chiffres)</label>
                  <TextField
                    id="set-otp"
                    name="set-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    size="sm"
                    value={draft.demoOtpCode}
                    onValueChange={(value) => patch('demoOtpCode', value.replace(/\D/g, '').slice(0, 6))}
                    placeholder={DEMO_OTP_CODE}
                    aria-invalid={errors.demoOtpCode ? true : undefined}
                    clearLabel="Effacer le code OTP"
                    inputClassName="font-mono tracking-[0.2em]"
                    className="w-full"
                  />
                  {errors.demoOtpCode ? (
                    <p className="dec-error">{errors.demoOtpCode}</p>
                  ) : (
                    <p className="dec-help">Valeur d’origine : {DEMO_OTP_CODE}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="set-validity" className="dec-label">Durée de validité du code (minutes)</label>
                  <TextField
                    id="set-validity"
                    name="set-validity"
                    type="number"
                    min={1}
                    max={30}
                    size="sm"
                    value={draft.otpValidityMinutes}
                    onValueChange={(value) => patch('otpValidityMinutes', value)}
                    aria-invalid={errors.otpValidityMinutes ? true : undefined}
                    clearable={false}
                    className="w-full"
                  />
                  {errors.otpValidityMinutes ? (
                    <p className="dec-error">{errors.otpValidityMinutes}</p>
                  ) : (
                    <p className="dec-help">Entre 1 et 30 minutes. Au-delà, le code expire.</p>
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
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="set-size" className="dec-label">Taille maximale par fichier (Mo)</label>
                  <TextField
                    id="set-size"
                    name="set-size"
                    type="number"
                    min={1}
                    max={20}
                    size="sm"
                    value={draft.maxFileSizeMb}
                    onValueChange={(value) => patch('maxFileSizeMb', value)}
                    aria-invalid={errors.maxFileSizeMb ? true : undefined}
                    clearable={false}
                    className="w-full"
                  />
                  {errors.maxFileSizeMb ? (
                    <p className="dec-error">{errors.maxFileSizeMb}</p>
                  ) : (
                    <p className="dec-help">Entre 1 et 20 Mo.</p>
                  )}
                </div>
                <div>
                  <label htmlFor="set-prefix" className="dec-label">Préfixe des références de demande</label>
                  <TextField
                    id="set-prefix"
                    name="set-prefix"
                    type="text"
                    size="sm"
                    value={draft.referencePrefix}
                    onValueChange={(value) => patch('referencePrefix', value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6))}
                    placeholder="DEC"
                    aria-invalid={errors.referencePrefix ? true : undefined}
                    clearLabel="Effacer le préfixe"
                    inputClassName="font-mono tracking-[0.08em]"
                    className="w-full"
                  />
                  {errors.referencePrefix ? (
                    <p className="dec-error">{errors.referencePrefix}</p>
                  ) : (
                    <p className="dec-help">
                      2 à 6 lettres majuscules. Exemple : {draft.referencePrefix || 'DEC'}-2026-000042.
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <p className="dec-label">Extensions acceptées</p>
                  <div className="flex flex-wrap gap-x-6 gap-y-2.5 rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
                    {ALLOWED_EXTENSIONS.map((extension) => (
                      <Checkbox
                        key={extension}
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
                  {errors.allowedExtensions ? <p className="dec-error">{errors.allowedExtensions}</p> : null}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="set-notice" className="dec-label">Mention légale (PDF)</label>
                  <Textarea
                    id="set-notice"
                    name="set-notice"
                    rows={2}
                    value={draft.demoNotice}
                    onValueChange={(next) => patch('demoNotice', next)}
                    placeholder="DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE"
                    aria-invalid={errors.demoNotice ? true : undefined}
                    className="min-h-[5.5rem] resize-y leading-relaxed"
                  />
                  {errors.demoNotice ? (
                    <p className="dec-error">{errors.demoNotice}</p>
                  ) : (
                    <p className="dec-help">10 à 160 caractères. Cette mention figure sur les PDF générés.</p>
                  )}
                </div>
              </div>
            </Panel>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] text-[var(--muted)]">
                {dirty ? 'Des modifications ne sont pas encore enregistrées.' : 'Tous les paramètres affichés sont enregistrés.'}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  disabled={!dirty || saving}
                  onClick={() => {
                    setDraft(draftFromSettings(state.settings))
                    setErrors({})
                    setFormError('')
                  }}
                  className={secondaryButtonClass}
                >
                  Annuler les modifications
                </Button>
                <Button type="submit" disabled={!dirty || saving} className={primaryButtonClass}>
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
                  {saving ? 'Enregistrement' : 'Enregistrer les paramètres'}
                </Button>
              </div>
            </div>
          </div>

          <aside className="flex min-w-0 flex-col gap-5">
            <Panel className="p-5 sm:p-6">
              <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Données locales</h2>
              <dl className="mt-4 flex flex-col gap-2.5 text-[12.5px]">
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
                <p className="mt-4 text-[11.5px] leading-relaxed text-[var(--muted)]">
                  Session en cours : {me.firstName} {me.lastName}. La réinitialisation vous déconnectera.
                </p>
              ) : null}
            </Panel>

            <Panel className="p-5">
              <p className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[var(--muted)]">
                <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-4 shrink-0 text-[var(--brand-ink)]" />
                Les données sont conservées dans le stockage local de ce navigateur.
              </p>
            </Panel>
          </aside>
        </div>
      </form>

      <Dialog
        open={resetOpen}
        onOpenChange={(open) => {
          if (!open) setResetOpen(false)
        }}
      >
        <DialogContent size="md">
          <span className="grid size-12 place-items-center rounded-[var(--control-radius)] bg-[var(--danger-soft)] text-[var(--danger-ink)]">
            <HugeiconsIcon icon={Delete02Icon} className="size-5" />
          </span>
          <DialogTitle>Réinitialiser toutes les données ?</DialogTitle>
          <DialogDescription>
            Toutes les demandes, pièces, documents émis, notifications, comptes créés, réglages et entrées d’audit stockés dans
            ce navigateur seront remplacés par les données de départ. Vous serez déconnecté et devrez vous reconnecter avec un
            compte. Cette action est irréversible.
          </DialogDescription>
          <DialogFooter stack={false}>
            <DialogClose type="button" variant="quiet" onClick={() => setResetOpen(false)}>
              Annuler
            </DialogClose>
            <Button onClick={confirmReset} className={dangerButtonClass}>
              <HugeiconsIcon icon={Refresh01Icon} className="size-4" />
              Réinitialiser et me déconnecter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
