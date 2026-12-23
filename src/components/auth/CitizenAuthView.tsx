'use client'

import { Field, FieldLabel } from '@ui-sdk/react/field'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  CheckmarkCircle02Icon,
  IdentityCardIcon,
  InformationCircleIcon,
  LockPasswordIcon,
  Refresh01Icon,
  ShieldCheckIcon,
} from '@hugeicons/core-free-icons'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { ActionButton } from '@/components/controls'
import { TextField, TextFieldError } from '@/components/controls/text-field'
import { toast } from '@/components/controls/toaster'
import { useApp } from '@/components/providers/AppProvider'

import { authEyebrowClass, authHintClass, authLabelClass, authLeadClass, authTitleClass } from './styles'
import { npiSchema, otpCodeSchema } from '@/lib/decfast/validation'
import { formatDateTime } from '@/lib/decfast/format'

type Step = 'npi' | 'otp'

export function CitizenAuthView() {
  const router = useRouter()
  const { ready, session, state, startCitizenOtp, verifyCitizenOtp } = useApp()
  const [step, setStep] = useState<Step>('npi')
  const [npi, setNpi] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [expiresAt, setExpiresAt] = useState<string | null>(null)
  const [resending, setResending] = useState(false)

  const otpCode = state?.settings.demoOtpCode ?? '135790'
  const validityMinutes = state?.settings.otpValidityMinutes ?? 10

  useEffect(() => {
    if (ready && session?.role === 'citizen') router.replace('/citoyen')
  }, [ready, session, router])

  const requestOtp = async () => {
    setError('')
    const parsed = npiSchema.safeParse(npi)
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'NPI invalide.')
      throw new Error('NPI invalide')
    }
    const result = await startCitizenOtp(parsed.data)
    if (!result.ok) {
      setError(result.error)
      throw new Error(result.error)
    }
    setExpiresAt(result.value.expiresAt)
    setCode('')
    setStep('otp')
    toast('Code OTP préparé', {
      description: `Votre code à usage unique : ${otpCode}`,
    })
    return result
  }

  const submitOtp = async () => {
    setError('')
    const parsed = otpCodeSchema.safeParse(code)
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Code OTP invalide.')
      throw new Error('Code invalide')
    }
    const result = await verifyCitizenOtp(npi, parsed.data)
    if (!result.ok) {
      setError(result.error)
      throw new Error(result.error)
    }
    toast.success('Connexion réussie', {
      description: 'Bienvenue dans votre espace citoyen.',
    })
    router.replace('/citoyen')
    return result
  }

  const resendOtp = async () => {
    setResending(true)
    setError('')
    const result = await startCitizenOtp(npi)
    setResending(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setExpiresAt(result.value.expiresAt)
    toast('Nouveau code OTP préparé', {
      description: `Votre code à usage unique : ${otpCode}`,
    })
  }

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--panel-shadow)] sm:p-8">
      <p className={authEyebrowClass}>
        <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
        Espace citoyen · Étape {step === 'npi' ? '1' : '2'} sur 2
      </p>
      <h1 className={authTitleClass}>{step === 'npi' ? 'Identifiez-vous avec votre NPI' : 'Saisissez le code OTP'}</h1>
      <p className={authLeadClass}>
        {step === 'npi'
          ? 'Saisissez votre numéro personnel d’identification pour recevoir votre code à usage unique.'
          : `Un code OTP a été préparé pour le NPI ${npi}. Il expire le ${formatDateTime(expiresAt ?? undefined)}.`}
      </p>

      <ol className="mt-5 flex items-center gap-2" aria-label="Étapes de connexion">
        {[
          { id: 'npi' as const, label: 'NPI' },
          { id: 'otp' as const, label: 'Code OTP' },
        ].map((item, index) => {
          const current = item.id === step
          const done = item.id === 'npi' && step === 'otp'
          return (
            <li key={item.id} className="flex min-w-0 flex-1 items-center gap-2">
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${
                  current || done ? 'bg-[var(--brand)] text-white' : 'bg-[var(--soft-strong)] text-[var(--muted)]'
                }`}
                aria-current={current ? 'step' : undefined}
              >
                {done ? <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" /> : index + 1}
              </span>
              <span className={`truncate text-[12.5px] font-semibold ${current || done ? 'text-[var(--ink)]' : 'text-[var(--muted)]'}`}>
                {item.label}
              </span>
              {index === 0 ? <span aria-hidden className="h-px flex-1 bg-[var(--line-strong)]" /> : null}
            </li>
          )
        })}
      </ol>

      {step === 'npi' ? (
        <form
          className="mt-6 flex flex-col gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            void requestOtp().catch(() => undefined)
          }}
        >
          <Field name="npi">
            <FieldLabel className={authLabelClass}>NPI (13 chiffres)</FieldLabel>
            <TextField
              name="npi"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]{13}"
              maxLength={13}
              required
              autoFocus
              placeholder="Votre NPI"
              value={npi}
              onValueChange={(next) => {
                setNpi(next.replace(/\D/g, '').slice(0, 13))
                if (error) setError('')
              }}
              start={<HugeiconsIcon icon={IdentityCardIcon} />}
              clearLabel="Effacer le NPI"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'npi-error' : 'npi-help'}
              className="w-full"
            />
            <TextFieldError match="valueMissing">Saisissez votre NPI.</TextFieldError>
            <TextFieldError match="patternMismatch">Le NPI doit contenir exactement 13 chiffres.</TextFieldError>
            <p id="npi-help" className="mt-2 px-1 text-[12px] leading-relaxed text-[var(--muted)]">
              Votre NPI permet de retrouver votre compte citoyen et de préparer votre code à usage unique. Aucun numéro
              de téléphone ne vous est demandé.
            </p>
          </Field>

          {error ? (
            <p id="npi-error" role="alert" className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[12.5px] font-medium text-red-800">
              <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          ) : null}

          <ActionButton
            key="request-otp"
            type="button"
            size="lg"
            className="dec-action mt-1 !w-full"
            pendingLabel="Préparation du code"
            successLabel="Code prêt"
            errorLabel="Vérifiez le NPI"
            resetAfter={2500}
            onAction={requestOtp}
          >
            Recevoir le code OTP
          </ActionButton>

          <p className={authHintClass}>
            Le code OTP s’affiche à l’écran et reste valable {validityMinutes} minutes.
          </p>
        </form>
      ) : (
        <form
          className="mt-6 flex flex-col gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            void submitOtp().catch(() => undefined)
          }}
        >
          <div className="rounded-2xl border border-[var(--brand-soft)] bg-[var(--brand-soft)] px-4 py-4">
            <p className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-[var(--brand-ink)]">
              <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-4 shrink-0" />
              <span>
                <span className="block font-semibold">Code OTP pour cette connexion</span>
                <span className="mt-1 block font-mono text-[24px] leading-none font-bold tracking-[0.28em] text-[var(--ink)] select-all">
                  {otpCode}
                </span>
                <span className="mt-2 block">Saisissez ce code à 6 chiffres pour confirmer votre identité.</span>
              </span>
            </p>
          </div>

          <Field name="otp">
            <FieldLabel className={authLabelClass}>Code OTP (6 chiffres)</FieldLabel>
            <TextField
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              autoFocus
              placeholder="••••••"
              value={code}
              onValueChange={(next) => {
                setCode(next.replace(/\D/g, '').slice(0, 6))
                if (error) setError('')
              }}
              start={<HugeiconsIcon icon={LockPasswordIcon} />}
              clearLabel="Effacer le code"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'otp-error' : undefined}
              className="w-full"
            />
            <TextFieldError match="valueMissing">Saisissez le code OTP.</TextFieldError>
            <TextFieldError match="patternMismatch">Le code OTP contient 6 chiffres.</TextFieldError>
          </Field>

          {error ? (
            <p id="otp-error" role="alert" className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[12.5px] font-medium text-red-800">
              <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          ) : null}

          <ActionButton
            key="verify-otp"
            type="button"
            size="lg"
            className="dec-action mt-1 !w-full"
            pendingLabel="Vérification du code"
            successLabel="Connexion réussie"
            errorLabel="Code refusé"
            resetAfter={2500}
            onAction={submitOtp}
          >
            Se connecter
          </ActionButton>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setStep('npi')
                setCode('')
                setError('')
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            >
              <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
              Modifier le NPI
            </button>
            <button
              type="button"
              onClick={() => void resendOtp()}
              disabled={resending}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-semibold text-[var(--brand-ink)] underline decoration-1 underline-offset-4 transition hover:decoration-2 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none disabled:opacity-50"
            >
              <HugeiconsIcon icon={Refresh01Icon} className={`size-4 ${resending ? 'animate-spin motion-reduce:animate-none' : ''}`} />
              {resending ? 'Nouveau code en cours' : 'Demander un nouveau code'}
            </button>
          </div>

          <p className={authHintClass}>
            <HugeiconsIcon icon={ShieldCheckIcon} className="mr-1.5 inline size-4 align-[-3px] text-[var(--brand-ink)]" />
            Après 5 codes erronés ou à l’expiration, demandez un nouveau code.
          </p>
        </form>
      )}
    </section>
  )
}
