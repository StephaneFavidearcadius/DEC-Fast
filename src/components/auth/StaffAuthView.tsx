'use client'

import { Field, FieldLabel } from '@ui-sdk/react/field'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  InformationCircleIcon,
  Mail01Icon,
  ShieldCheckIcon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { GlassActionButton } from '@/components/liquid-glass'
import { GlassInput, GlassInputError } from '@/components/liquid-glass/glass-input'
import { toast } from '@/components/liquid-glass/glass-toast'
import { useApp } from '@/components/providers/AppProvider'

import { PasswordInput } from './PasswordInput'
import {
  authEyebrowClass,
  authFooterTextClass,
  authHintClass,
  authInlineLinkClass,
  authLabelClass,
  authLeadClass,
  authTitleClass,
} from './styles'
import { staffLoginSchema, zodFieldErrors } from '@/lib/decfast/validation'

const DEMO_ACCOUNTS = [
  {
    role: 'Agent',
    email: 'agent@decfast.demo',
    description: 'Traite les demandes : prise en charge, vérification des pièces, acceptation, préparation, rejet.',
  },
  {
    role: 'Administrateur',
    email: 'admin@decfast.demo',
    description: 'Dispose de tous les droits de l’agent, plus les types de documents, les comptes et les paramètres.',
  },
]

export function StaffAuthView() {
  const router = useRouter()
  const { ready, session, state, signInStaff } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const demoPassword = 'DecFast2026!'

  useEffect(() => {
    if (ready && session && session.role !== 'citizen') router.replace('/admin')
  }, [ready, session, router])

  const submit = async () => {
    setError('')
    setFieldErrors({})
    const parsed = staffLoginSchema.safeParse({ email, password })
    if (!parsed.success) {
      const errors = zodFieldErrors(parsed.error)
      setFieldErrors(errors)
      setError(Object.values(errors)[0] ?? 'Identifiants invalides.')
      throw new Error('Champs invalides')
    }
    const result = await signInStaff(parsed.data.email, parsed.data.password)
    if (!result.ok) {
      setFieldErrors(result.fieldErrors ?? {})
      setError(result.error)
      throw new Error(result.error)
    }
    toast.success('Connexion réussie', {
      description: result.value.session.role === 'admin' ? 'Vous êtes connecté en tant qu’administrateur.' : 'Vous êtes connecté en tant qu’agent.',
    })
    router.replace('/admin')
    return result
  }

  const fillDemoAccount = (accountEmail: string) => {
    setEmail(accountEmail)
    setPassword(demoPassword)
    setError('')
    setFieldErrors({})
  }

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--panel-shadow)] sm:p-8">
      <p className={authEyebrowClass}>
        <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
        Espace agent et administration
      </p>
      <h1 className={authTitleClass}>Connexion au back-office</h1>
      <p className={authLeadClass}>
        Connectez-vous avec un compte agent ou administrateur de démonstration pour traiter les demandes fictives.
      </p>

      <form
        className="mt-6 flex flex-col gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void submit().catch(() => undefined)
        }}
      >
        <Field name="email">
          <FieldLabel className={authLabelClass}>Adresse e-mail professionnelle</FieldLabel>
          <GlassInput
            name="email"
            type="email"
            autoComplete="username"
            placeholder="agent@decfast.demo"
            value={email}
            onValueChange={(next) => {
              setEmail(next)
              if (error) setError('')
            }}
            start={<HugeiconsIcon icon={Mail01Icon} />}
            clearLabel="Effacer l’adresse e-mail"
            aria-invalid={fieldErrors.email ? true : undefined}
            className="w-full"
          />
          <GlassInputError match="valueMissing">Indiquez votre adresse e-mail.</GlassInputError>
          <GlassInputError match="typeMismatch">Cette adresse e-mail n’est pas valide.</GlassInputError>
          {fieldErrors.email ? <p className="mt-2 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{fieldErrors.email}</p> : null}
        </Field>

        <Field name="password">
          <FieldLabel className={authLabelClass}>Mot de passe</FieldLabel>
          <PasswordInput
            name="password"
            autoComplete="current-password"
            placeholder="Mot de passe de démonstration"
            value={password}
            onValueChange={(next) => {
              setPassword(next)
              if (error) setError('')
            }}
            aria-invalid={fieldErrors.password ? true : undefined}
            className="w-full"
          />
          <GlassInputError match="valueMissing">Saisissez votre mot de passe.</GlassInputError>
          {fieldErrors.password ? <p className="mt-2 px-1 text-[12px] font-medium text-red-700 dark:text-red-300">{fieldErrors.password}</p> : null}
        </Field>

        {error ? (
          <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[12.5px] leading-relaxed font-medium text-red-800 dark:text-red-200">
            <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        ) : null}

        <GlassActionButton
          type="button"
          size="lg"
          className="dec-action mt-1 !w-full"
          pendingLabel="Connexion en cours"
          successLabel="Connexion réussie"
          errorLabel="Connexion refusée"
          resetAfter={2500}
          onAction={submit}
        >
          Se connecter
        </GlassActionButton>
      </form>

      <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-4">
        <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--ink)]">
          <HugeiconsIcon icon={InformationCircleIcon} className="size-4 text-[var(--brand-ink)]" />
          Comptes de démonstration
        </p>
        <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--muted)]">
          Mot de passe commun : <span className="font-mono font-semibold text-[var(--ink)] select-all">{demoPassword}</span>
          {state ? (
            <>
              {' '}
              · compte actif : {state.accounts.filter((account) => account.role !== 'citizen' && account.isActive).length} comptes
            </>
          ) : null}
        </p>
        <div className="mt-3 flex flex-col gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <div
              key={account.email}
              className="flex flex-col gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-[var(--ink)]">
                  {account.role} · <span className="font-mono font-medium break-all">{account.email}</span>
                </p>
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--muted)]">{account.description}</p>
              </div>
              <button
                type="button"
                onClick={() => fillDemoAccount(account.email)}
                className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--brand)] hover:text-[var(--brand-ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
              >
                Utiliser
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-[var(--muted)]">
          <HugeiconsIcon icon={ShieldCheckIcon} className="mt-0.5 size-3.5 shrink-0 text-[var(--brand-ink)]" />
          Après 5 tentatives échouées, la connexion à un compte est bloquée pendant 5 minutes.
        </p>
      </div>

      <p className={authHintClass + ' mt-4'}>
        Les comptes, mots de passe et sessions sont stockés uniquement dans ce navigateur pour la démonstration. Ne
        réutilisez jamais un mot de passe réel ici.
      </p>

      <p className={authFooterTextClass}>
        Vous êtes citoyen ?{' '}
        <Link href="/connexion" className={authInlineLinkClass}>
          Accéder à l’espace citoyen
        </Link>
      </p>
    </section>
  )
}
