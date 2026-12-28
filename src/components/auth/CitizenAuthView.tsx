'use client'

import { Field, FieldLabel } from '@ui-sdk/react/field'
import { ArrowLeft, CircleCheck, IdCard, Info, LockKeyhole, RefreshCw, ShieldCheck } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { ActionButton, Button } from '@/components/controls'
import { TextField, TextFieldError } from '@/components/controls/text-field'
import { toast } from '@/components/controls/toaster'
import { backLinkClass, errorTextClass, helperTextClass, textActionClass } from '@/components/layout/ui'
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
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef<Step>('npi')

  const otpCode = state?.settings.demoOtpCode ?? '135790'
  const validityMinutes = state?.settings.otpValidityMinutes ?? 10

  useEffect(() => {
    if (ready && session?.role === 'citizen') router.replace('/citoyen')
  }, [ready, session, router])

  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    stepHeading.current?.focus()
  }, [step])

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
    <section className="dec-panel p-6 sm:p-8">
      <p className={authEyebrowClass}>
        <span aria-hidden className="size-1.5 rounded-[var(--control-radius)] bg-[var(--brand)]" />
        Espace citoyen · Étape {step === 'npi' ? '1' : '2'} sur 2
      </p>
      <h1
        ref={stepHeading}
        tabIndex={-1}
        className={`${authTitleClass} rounded-[var(--control-radius)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none`}
      >
        {step === 'npi' ? 'Identifiez-vous avec votre NPI' : 'Saisissez le code OTP'}
      </h1>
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
                className={`grid size-7 shrink-0 place-items-center rounded-[var(--control-radius)] text-[12px] font-semibold ${
                  current || done ? 'bg-[var(--brand)] text-white' : 'bg-[var(--soft-strong)] text-[var(--muted)]'
                }`}
                aria-current={current ? 'step' : undefined}
              >
                {done ? <CircleCheck className="size-4" aria-hidden /> : index + 1}
              </span>
              <span className={`truncate text-[12.5px] font-semibold ${current || done ? 'text-[var(--ink)]' : 'text-[var(--muted)]'}`}>
                {item.label}
                {done ? <span className="sr-only"> (étape terminée)</span> : null}
                {!current && !done ? <span className="sr-only"> (étape à venir)</span> : null}
              </span>
              {index === 0 ? <span aria-hidden className="h-px flex-1 bg-[var(--line-strong)]" /> : null}
            </li>
          )
        })}
      </ol>

      <div
        className="dec-step-progress mt-4"
        role="progressbar"
        aria-label="Progression de la connexion"
        aria-valuemin={1}
        aria-valuemax={2}
        aria-valuenow={step === 'npi' ? 1 : 2}
        aria-valuetext={`Étape ${step === 'npi' ? 1 : 2} sur 2`}
      >
        <span style={{ width: step === 'npi' ? '50%' : '100%' }} />
      </div>

      {step === 'npi' ? (
        <form
          key="request-otp"
          className="dec-step-enter mt-6 flex flex-col gap-4"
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
              start={<IdCard />}
              clearLabel="Effacer le NPI"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'npi-error' : 'npi-help'}
              className="w-full"
            />
            <TextFieldError match="valueMissing">Saisissez votre NPI.</TextFieldError>
            <TextFieldError match="patternMismatch">Le NPI doit contenir exactement 13 chiffres.</TextFieldError>
            <p id="npi-help" className={helperTextClass}>
              Votre NPI permet de retrouver votre compte citoyen et de préparer votre code à usage unique. Aucun numéro
              de téléphone ne vous est demandé.
            </p>
          </Field>

          {error ? (
            <p id="npi-error" role="alert" className={errorTextClass}>
              {error}
            </p>
          ) : null}

          <ActionButton
            key="request-otp"
            type="button"
            size="lg"
            className="mt-1 w-full"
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
          key="verify-otp"
          className="dec-step-enter mt-6 flex flex-col gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            void submitOtp().catch(() => undefined)
          }}
        >
          <div className="dec-alert dec-alert-brand">
            <Info className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold">Code OTP pour cette connexion</p>
              <p className="mt-1 font-mono text-[24px] leading-none font-bold tracking-[0.28em] text-[var(--ink)] select-all">
                {otpCode}
              </p>
              <p className="mt-2">Saisissez ce code à 6 chiffres pour confirmer votre identité.</p>
            </div>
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
              placeholder="••••••"
              value={code}
              onValueChange={(next) => {
                setCode(next.replace(/\D/g, '').slice(0, 6))
                if (error) setError('')
              }}
              start={<LockKeyhole />}
              clearLabel="Effacer le code"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'otp-error' : undefined}
              className="w-full"
            />
            <TextFieldError match="valueMissing">Saisissez le code OTP.</TextFieldError>
            <TextFieldError match="patternMismatch">Le code OTP contient 6 chiffres.</TextFieldError>
          </Field>

          {error ? (
            <p id="otp-error" role="alert" className={errorTextClass}>
              {error}
            </p>
          ) : null}

          <ActionButton
            key="verify-otp"
            type="button"
            size="lg"
            className="mt-1 w-full"
            pendingLabel="Vérification du code"
            successLabel="Connexion réussie"
            errorLabel="Code refusé"
            resetAfter={2500}
            onAction={submitOtp}
          >
            Se connecter
          </ActionButton>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              onClick={() => {
                setStep('npi')
                setCode('')
                setError('')
              }}
              className={backLinkClass}
            >
              <ArrowLeft className="size-4" />
              Modifier le NPI
            </Button>
            <Button
              onClick={() => void resendOtp()}
              disabled={resending}
              className={`${textActionClass} disabled:opacity-50`}
            >
              <RefreshCw className={`size-4 ${resending ? 'animate-spin motion-reduce:animate-none' : ''}`} />
              {resending ? 'Nouveau code en cours' : 'Demander un nouveau code'}
            </Button>
          </div>

          <p className={authHintClass}>
            <ShieldCheck className="mr-1.5 inline size-4 align-[-3px] text-[var(--brand-ink)]" />
            Après 5 codes erronés ou à l’expiration, demandez un nouveau code.
          </p>
        </form>
      )}
    </section>
  )
}
