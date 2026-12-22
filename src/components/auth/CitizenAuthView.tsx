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
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import { GlassActionButton } from '@/components/liquid-glass'
import { GlassInput, GlassInputError } from '@/components/liquid-glass/glass-input'
import { toast } from '@/components/liquid-glass/glass-toast'
import { useApp } from '@/components/providers/AppProvider'

import { authEyebrowClass, authFooterTextClass, authHintClass, authInlineLinkClass, authLabelClass, authLeadClass, authTitleClass } from './styles'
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

  const demoOtpCode = state?.settings.demoOtpCode ?? '135790'
  const validityMinutes = state?.settings.otpValidityMinutes ?? 10

  useEffect(() => {
    if (ready && session?.role === 'citizen') router.replace('/citoyen')
  }, [ready, session, router])

  const npiError = useMemo(() => {
    if (!error) return ''
    return error
  }, [error])

  const requestOtp = async () => {
    setError('')
    const parsed = npiSchema.safeParse(npi)
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'NPI fictif invalide.')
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
    toast('Code OTP de test préparé', {
      description: `Aucun SMS réel n’est envoyé. Code de test : ${demoOtpCode}`,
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
      description: 'Bienvenue dans votre espace citoyen de démonstration.',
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
    toast('Nouveau code OTP de test préparé', {
      description: `Code de test : ${demoOtpCode}. Aucun SMS réel n’est envoyé.`,
    })
  }

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--panel-shadow)] sm:p-8">
      <p className={authEyebrowClass}>
        <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
        Espace citoyen · Étape {step === 'npi' ? '1' : '2'} sur 2
      </p>
      <h1 className={authTitleClass}>{step === 'npi' ? 'Identifiez-vous avec un NPI fictif' : 'Saisissez le code OTP de test'}</h1>
      <p className={authLeadClass}>
        {step === 'npi'
          ? 'Saisissez l’un des NPI fictifs de démonstration. Aucun numéro de téléphone n’est demandé et aucun SMS réel n’est envoyé.'
          : `Un code OTP de test a été préparé pour le NPI ${npi}. Il expire le ${formatDateTime(expiresAt ?? undefined)}.`}
      </p>

      <ol className="mt-5 flex items-center gap-2" aria-label="Étapes de connexion">
        {[
          { id: 'npi' as const, label: 'NPI fictif' },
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
            <FieldLabel className={authLabelClass}>NPI fictif (13 chiffres)</FieldLabel>
            <GlassInput
              name="npi"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]{13}"
              maxLength={13}
              required
              autoFocus
              placeholder="Ex. 9900000000001"
              value={npi}
              onValueChange={(next) => {
                setNpi(next.replace(/\D/g, '').slice(0, 13))
                if (error) setError('')
              }}
              start={<HugeiconsIcon icon={IdentityCardIcon} />}
              clearLabel="Effacer le NPI"
              aria-invalid={npiError ? true : undefined}
              aria-describedby={npiError ? 'npi-error' : 'npi-help'}
              className="w-full"
            />
            <GlassInputError match="valueMissing">Saisissez votre NPI fictif.</GlassInputError>
            <GlassInputError match="patternMismatch">Le NPI fictif doit contenir exactement 13 chiffres.</GlassInputError>
            <p id="npi-help" className="mt-2 px-1 text-[12px] leading-relaxed text-[var(--muted)]">
              Le NPI est fictif et ne provient d’aucun registre réel. Seuls les comptes de démonstration existants peuvent
              recevoir un code.
            </p>
          </Field>

          {error ? (
            <p id="npi-error" role="alert" className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[12.5px] font-medium text-red-800 dark:text-red-200">
              <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          ) : null}

          <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ink)]">
              <HugeiconsIcon icon={InformationCircleIcon} className="size-4 text-[var(--brand-ink)]" />
              NPI fictifs utilisables
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { npi: '9900000000001', name: 'Awa KOFFI' },
                { npi: '9900000000002', name: 'Kossi ADJOVI' },
              ].map((demo) => (
                <button
                  key={demo.npi}
                  type="button"
                  onClick={() => {
                    setNpi(demo.npi)
                    setError('')
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                >
                  {demo.npi}
                  <span className="font-normal text-[var(--muted)]">{demo.name}</span>
                </button>
              ))}
            </div>
          </div>

          <GlassActionButton
            key="request-otp"
            type="button"
            size="lg"
            className="dec-action mt-1 !w-full"
            pendingLabel="Préparation du code"
            successLabel="Code de test prêt"
            errorLabel="Vérifiez le NPI"
            resetAfter={2500}
            onAction={requestOtp}
          >
            Recevoir le code OTP de test
          </GlassActionButton>

          <p className={authHintClass}>
            Aucun SMS réel n’est envoyé. Le code OTP de test s’affiche à l’écran et reste valable {validityMinutes} minutes.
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
                <span className="block font-semibold">Code OTP de test pour cette démonstration</span>
                <span className="mt-1 block font-mono text-[24px] leading-none font-bold tracking-[0.28em] text-[var(--ink)] select-all">
                  {demoOtpCode}
                </span>
                <span className="mt-2 block">Aucun SMS réel n’est envoyé. Ce code est fictif et commun à tous les comptes de démonstration.</span>
              </span>
            </p>
          </div>

          <Field name="otp">
            <FieldLabel className={authLabelClass}>Code OTP (6 chiffres)</FieldLabel>
            <GlassInput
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
            <GlassInputError match="valueMissing">Saisissez le code OTP de test.</GlassInputError>
            <GlassInputError match="patternMismatch">Le code OTP contient 6 chiffres.</GlassInputError>
          </Field>

          {error ? (
            <p id="otp-error" role="alert" className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[12.5px] font-medium text-red-800 dark:text-red-200">
              <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          ) : null}

          <GlassActionButton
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
          </GlassActionButton>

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
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-semibold text-[var(--brand-ink)] underline decoration-1 underline-offset-4 transition hover:decoration-2 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none disabled:opacity-50 ${authInlineLinkClass} !no-underline`}
            >
              <HugeiconsIcon icon={Refresh01Icon} className={`size-4 ${resending ? 'animate-spin motion-reduce:animate-none' : ''}`} />
              {resending ? 'Nouveau code en cours' : 'Demander un nouveau code'}
            </button>
          </div>

          <p className={authHintClass}>
            <HugeiconsIcon icon={ShieldCheckIcon} className="mr-1.5 inline size-4 align-[-3px] text-[var(--brand-ink)]" />
            Après 5 codes erronés ou à l’expiration, demandez un nouveau code de test.
          </p>
        </form>
      )}

      {ready && session && session.role !== 'citizen' ? (
        <p className={`mt-4 ${authHintClass}`}>
          Une session agent est active.{' '}
          <Link href="/admin" className={authInlineLinkClass}>
            Ouvrir le back-office
          </Link>
          .
        </p>
      ) : null}

      <p className={authFooterTextClass}>
        Vous êtes agent ou administrateur ?{' '}
        <Link href="/connexion/agent" className={authInlineLinkClass}>
          Accéder à l’espace agent
        </Link>
      </p>
    </section>
  )
}
