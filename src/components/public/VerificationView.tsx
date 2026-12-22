'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  CheckmarkCircle02Icon,
  FileValidationIcon,
  QrCode01Icon,
  Search01Icon,
  ShieldCheckIcon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'

import { GlassActionButton } from '@/components/liquid-glass'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { useApp } from '@/components/providers/AppProvider'
import { EmptyState, InfoNote, PageLead, PageLoading, Panel, StatusPill, linkClass, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { formatDateTime } from '@/lib/decfast/format'
import { buildVerificationOutcome, findIssuedDocumentByReference } from '@/lib/decfast/service'

export function VerificationSearchView() {
  const router = useRouter()
  const { state } = useApp()
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [searching, setSearching] = useState(false)

  const search = async () => {
    const value = query.trim()
    if (!value) {
      setError('Saisissez une référence de document ou un jeton de vérification.')
      throw new Error('Champ vide')
    }
    if (!state) throw new Error('Application en cours de chargement')
    await new Promise<void>((resolve) => window.setTimeout(resolve, 350))
    const issued = findIssuedDocumentByReference(state, value)
    if (!issued) {
      setError('Aucun document de démonstration ne correspond à cette référence ou à ce jeton.')
      throw new Error('Document introuvable')
    }
    setError('')
    router.push(`/verification-document/${encodeURIComponent(issued.verificationToken)}`)
  }

  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <PageLead
        eyebrow="Vérification publique"
        title="Vérifier un document de démonstration"
        description="Saisissez la référence du document ou le jeton encodé dans son QR code. La page de vérification ne révèle aucune donnée personnelle."
      />

      <Panel className="p-5 sm:p-7">
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            void search().catch(() => undefined)
            setSearching(false)
          }}
        >
          <label htmlFor="verification-query" className="text-sm font-medium text-[var(--ink)]">
            Référence du document ou jeton de vérification
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <GlassInput
                id="verification-query"
                name="verification-query"
                size="lg"
                placeholder="Ex. DEC-DOC-2026-8K3M2P"
                value={query}
                onValueChange={(next) => {
                  setQuery(next)
                  if (error) setError('')
                }}
                start={<HugeiconsIcon icon={QrCode01Icon} />}
                clearLabel="Effacer la recherche"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'verification-error' : undefined}
                className="w-full"
              />
            </div>
            <GlassActionButton
              type="submit"
              size="lg"
              className="dec-action sm:w-auto"
              pendingLabel="Vérification"
              successLabel="Document trouvé"
              errorLabel="Vérifiez la saisie"
              onAction={search}
              onActionError={() => setSearching(false)}
            >
              Vérifier
            </GlassActionButton>
          </div>
          {error ? (
            <p id="verification-error" role="alert" className="flex items-start gap-2 text-[13px] font-medium text-red-700 dark:text-red-300">
              <HugeiconsIcon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          ) : null}
          <p className="text-[12.5px] leading-relaxed text-[var(--muted)]" aria-live="polite">
            {searching ? 'Recherche en cours…' : 'Exemple de démonstration valide : DEC-DOC-2026-8K3M2P.'}
          </p>
        </form>
      </Panel>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: <HugeiconsIcon icon={ShieldCheckIcon} className="size-5" />,
            title: 'Aucune donnée personnelle',
            text: 'La page publique affiche uniquement la référence, le type générique, la date d’émission et l’état de validité de démonstration.',
          },
          {
            icon: <HugeiconsIcon icon={QrCode01Icon} className="size-5" />,
            title: 'QR code indicatif',
            text: 'Le QR code pointe vers cette vérification de démonstration. Il ne constitue ni une signature électronique ni une preuve juridique.',
          },
          {
            icon: <HugeiconsIcon icon={FileValidationIcon} className="size-5" />,
            title: 'Validité de démonstration',
            text: 'Un document peut être valide, révoqué ou introuvable. Un document révoqué est signalé clairement.',
          },
        ].map((item) => (
          <Panel key={item.title} className="p-5">
            <span className="grid size-10 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">{item.icon}</span>
            <h2 className="mt-3 text-[15px] font-semibold">{item.title}</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--muted)]">{item.text}</p>
          </Panel>
        ))}
      </div>

      <InfoNote>
        Vous cherchez plutôt à suivre votre demande ? Connectez-vous à votre{' '}
        <Link href="/connexion" className={linkClass}>
          espace citoyen
        </Link>
        .
      </InfoNote>
    </div>
  )
}

export function VerificationResultView() {
  const params = useParams<{ token: string }>()
  const { state } = useApp()
  if (!state) return <PageLoading label="Vérification du document" />

  const rawToken = Array.isArray(params?.token) ? params.token[0] : (params?.token ?? '')
  const token = decodeURIComponent(rawToken)
  const outcome = buildVerificationOutcome(state, token)

  return (
    <div className="mx-auto flex w-full max-w-[900px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link
        href="/verification-document"
        className="inline-flex w-fit items-center gap-2 rounded-full px-2 py-1 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
        Nouvelle vérification
      </Link>

      {outcome.status === 'not_found' ? (
        <EmptyState
          icon={<HugeiconsIcon icon={AlertCircleIcon} className="size-5" />}
          title="Document de démonstration introuvable"
          description="Ce jeton de vérification ne correspond à aucun document de démonstration émis. Vérifiez la référence ou le QR code, ou contactez le service de démonstration."
        >
          <Link href="/verification-document" className={primaryButtonClass}>
            Réessayer
          </Link>
        </EmptyState>
      ) : outcome.status === 'revoked' ? (
        <Panel className="p-5 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-red-500/10 text-red-700 dark:text-red-200">
                <HugeiconsIcon icon={AlertCircleIcon} className="size-6" />
              </span>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">Vérification publique</p>
                <h2 className="mt-1 text-[26px] leading-tight font-semibold tracking-[-0.03em]">Document de démonstration révoqué</h2>
              </div>
            </div>
            <StatusPill tone="danger">Révoqué</StatusPill>
          </div>
          <dl className="mt-6 grid gap-4 rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4 sm:grid-cols-2">
            <div>
              <dt className="text-[12px] text-[var(--muted)]">Référence du document</dt>
              <dd className="mt-0.5 text-[14px] font-semibold tabular-nums">{outcome.documentReference}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--muted)]">Type de document</dt>
              <dd className="mt-0.5 text-[14px] font-semibold">{outcome.documentTypeName ?? 'Document de démonstration'}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--muted)]">Référence de la demande</dt>
              <dd className="mt-0.5 text-[14px] font-semibold tabular-nums">{outcome.requestReference}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--muted)]">Émis le</dt>
              <dd className="mt-0.5 text-[14px] font-semibold">{formatDateTime(outcome.issuedAt)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[12px] text-[var(--muted)]">Révoqué le</dt>
              <dd className="mt-0.5 text-[14px] font-semibold">{formatDateTime(outcome.revokedAt)}</dd>
            </div>
          </dl>
          <div className="mt-5">
            <InfoNote tone="danger">
              Ce document de démonstration a été révoqué par l’administration. Il ne doit plus être présenté comme
              valide, même dans le cadre de la démonstration.
            </InfoNote>
          </div>
        </Panel>
      ) : (
        <Panel className="p-5 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-6" />
              </span>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">Vérification publique</p>
                <h2 className="mt-1 text-[26px] leading-tight font-semibold tracking-[-0.03em]">Document de démonstration valide</h2>
              </div>
            </div>
            <StatusPill tone="success">Valide (démonstration)</StatusPill>
          </div>

          <dl className="mt-6 grid gap-4 rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4 sm:grid-cols-2">
            <div>
              <dt className="text-[12px] text-[var(--muted)]">Référence du document</dt>
              <dd className="mt-0.5 text-[14px] font-semibold tabular-nums">{outcome.documentReference}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--muted)]">Type de document</dt>
              <dd className="mt-0.5 text-[14px] font-semibold">
                {outcome.documentTypeName}
                {outcome.documentTypeCategory ? <span className="ml-2 text-[12px] font-medium text-[var(--muted)]">{outcome.documentTypeCategory}</span> : null}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--muted)]">Référence de la demande</dt>
              <dd className="mt-0.5 text-[14px] font-semibold tabular-nums">{outcome.requestReference}</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--muted)]">Émis le</dt>
              <dd className="mt-0.5 text-[14px] font-semibold">{formatDateTime(outcome.issuedAt)}</dd>
            </div>
          </dl>

          <div className="mt-5 rounded-2xl border border-[var(--brand-soft)] bg-[var(--brand-soft)] px-4 py-3 text-[12.5px] leading-relaxed font-semibold text-[var(--brand-ink)]">
            {outcome.demoNotice ?? state.settings.demoNotice}
          </div>
          <div className="mt-4">
            <InfoNote>
              Cette page confirme uniquement l’existence, dans la démonstration DEC Fast, d’un document de démonstration
              non révoqué. Elle n’affiche aucune identité, date de naissance, NPI ou coordonnée. Elle ne constitue pas une
              preuve de validité d’un diplôme ou d’une attestation officielle.
            </InfoNote>
          </div>
        </Panel>
      )}

      <div className="flex flex-wrap gap-2">
        <Link href="/verification-document" className={secondaryButtonClass}>
          <HugeiconsIcon icon={Search01Icon} className="size-4" />
          Vérifier un autre document
        </Link>
        <Link href="/" className={secondaryButtonClass}>
          Retour à l’accueil
        </Link>
      </div>
    </div>
  )
}
