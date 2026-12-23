'use client'

import { Field, FieldLabel } from '@ui-sdk/react/field'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, Mail01Icon, ShieldCheckIcon } from '@hugeicons/core-free-icons'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { ActionButton } from '@/components/controls'
import { TextField, TextFieldError } from '@/components/controls/text-field'
import { toast } from '@/components/controls/toaster'
import { useApp } from '@/components/providers/AppProvider'

import { PasswordInput } from './PasswordInput'
import { authEyebrowClass, authHintClass, authLabelClass, authLeadClass, authTitleClass } from './styles'
import { staffLoginSchema, zodFieldErrors } from '@/lib/decfast/validation'

export function StaffAuthView() {
  const router = useRouter()
  const { ready, session, signInStaff } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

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

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--panel-shadow)] sm:p-8">
      <p className={authEyebrowClass}>
        <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
        Espace agent et administration
      </p>
      <h1 className={authTitleClass}>Connexion au back-office</h1>
      <p className={authLeadClass}>
        Connectez-vous avec votre compte agent ou administrateur pour traiter les demandes et gérer le service.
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
          <TextField
            name="email"
            type="email"
            autoComplete="username"
            placeholder="vous@decfast.bj"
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
          <TextFieldError match="valueMissing">Indiquez votre adresse e-mail.</TextFieldError>
          <TextFieldError match="typeMismatch">Cette adresse e-mail n’est pas valide.</TextFieldError>
          {fieldErrors.email ? <p className="mt-2 px-1 text-[12px] font-medium text-red-700">{fieldErrors.email}</p> : null}
        </Field>

        <Field name="password">
          <FieldLabel className={authLabelClass}>Mot de passe</FieldLabel>
          <PasswordInput
            name="password"
            autoComplete="current-password"
            placeholder="Votre mot de passe"
            value={password}
            onValueChange={(next) => {
              setPassword(next)
              if (error) setError('')
            }}
            aria-invalid={fieldErrors.password ? true : undefined}
            className="w-full"
          />
          <TextFieldError match="valueMissing">Saisissez votre mot de passe.</TextFieldError>
          {fieldErrors.password ? <p className="mt-2 px-1 text-[12px] font-medium text-red-700">{fieldErrors.password}</p> : null}
        </Field>

        {error ? (
          <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[12.5px] leading-relaxed font-medium text-red-800">
            <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        ) : null}

        <ActionButton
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
        </ActionButton>
      </form>

      <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-4">
        <p className="flex items-start gap-1.5 text-[12px] leading-relaxed text-[var(--muted)]">
          <HugeiconsIcon icon={ShieldCheckIcon} className="mt-0.5 size-3.5 shrink-0 text-[var(--brand-ink)]" />
          Après 5 tentatives échouées, la connexion à un compte est bloquée pendant 5 minutes.
        </p>
      </div>

      <p className={authHintClass + ' mt-4'}>
        Vos identifiants de connexion sont strictement personnels et ne doivent jamais être partagés.
      </p>
    </section>
  )
}
