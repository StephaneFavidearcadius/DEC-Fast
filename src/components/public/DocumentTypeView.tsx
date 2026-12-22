'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Attachment01Icon,
  InformationCircleIcon,
  Note01Icon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

import { useApp } from '@/components/providers/AppProvider'
import { DocumentTypeIcon } from '@/components/shared/document-type-icon'
import { EmptyState, InfoNote, PageLead, PageLoading, Panel, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { INTENDED_TYPE_KEY } from '@/lib/decfast/navigation'
import { RETRIEVAL_DESCRIPTIONS, RETRIEVAL_LABELS } from '@/lib/decfast/workflow'

export function DocumentTypeView() {
  const params = useParams<{ code: string }>()
  const router = useRouter()
  const { state, session } = useApp()

  if (!state) return <PageLoading label="Chargement du document" />

  const code = decodeURIComponent(params?.code ?? '').toUpperCase()
  const type = state.documentTypes.find((item) => item.code.toUpperCase() === code && item.isActive)

  if (!type) {
    return (
      <div className="mx-auto w-full max-w-[900px] px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          icon={<HugeiconsIcon icon={InformationCircleIcon} className="size-5" />}
          title="Document indisponible"
          description="Ce type de document n’existe pas ou n’est plus proposé dans le catalogue de démonstration."
        >
          <Link href="/documents" className={primaryButtonClass}>
            Retour au catalogue
          </Link>
        </EmptyState>
      </div>
    )
  }

  const startRequest = () => {
    try {
      window.sessionStorage.setItem(INTENDED_TYPE_KEY, type.code)
    } catch {
      // Stockage de session indisponible : le parcours repartira du choix du type.
    }
    if (session?.role === 'citizen') {
      router.push(`/citoyen/demandes/nouvelle?type=${type.code}`)
    } else {
      router.push('/connexion')
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link
        href="/documents"
        className="inline-flex w-fit items-center gap-2 rounded-full px-2 py-1 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
        Catalogue des documents
      </Link>

      <PageLead
        eyebrow={`${type.category} · ${type.code}`}
        title={type.name}
        description={type.description}
      >
        <button type="button" onClick={startRequest} className={`${primaryButtonClass} h-12 px-6 text-[15px]`}>
          {session?.role === 'citizen' ? 'Déposer une demande' : 'Commencer une demande'}
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
        </button>
        <p className="text-center text-[12px] text-[var(--muted)] lg:text-right">
          {session?.role === 'citizen'
            ? 'Vous serez dirigé vers le formulaire de demande.'
            : 'Vous serez invité à vous identifier avec un NPI fictif et un code OTP de test.'}
        </p>
      </PageLead>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div className="flex flex-col gap-5">
          <Panel className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                <HugeiconsIcon icon={Note01Icon} className="size-5" />
              </span>
              <div>
                <h2 className="text-[18px] font-semibold tracking-[-0.02em]">Conditions de démonstration</h2>
                <p className="text-[12.5px] text-[var(--muted)]">Hypothèses fictives, non officielles</p>
              </div>
            </div>
            <ul className="mt-4 flex flex-col gap-2.5">
              {type.conditions.map((condition) => (
                <li key={condition} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-[var(--ink)]">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-[var(--brand)]" />
                  <span>{condition}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                <HugeiconsIcon icon={Note01Icon} className="size-5" />
              </span>
              <div>
                <h2 className="text-[18px] font-semibold tracking-[-0.02em]">Informations demandées</h2>
                <p className="text-[12.5px] text-[var(--muted)]">Champs définis pour ce type de document</p>
              </div>
            </div>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {type.formFields.map((field) => (
                <li key={field.key} className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold">{field.label}</span>
                    <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
                      {field.required ? 'Obligatoire' : 'Facultatif'}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">
                    {field.type === 'date'
                      ? 'Date au format jour / mois / année.'
                      : field.type === 'year'
                        ? 'Année sur 4 chiffres.'
                        : field.type === 'select'
                          ? `Choix parmi : ${(field.options ?? []).join(', ')}.`
                          : field.type === 'textarea'
                            ? (field.help ?? 'Texte libre, 600 caractères maximum.')
                            : (field.placeholder ?? 'Texte libre.')}
                  </p>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                <HugeiconsIcon icon={Attachment01Icon} className="size-5" />
              </span>
              <div>
                <h2 className="text-[18px] font-semibold tracking-[-0.02em]">Pièces justificatives fictives</h2>
                <p className="text-[12.5px] text-[var(--muted)]">
                  Formats acceptés et taille maximale : {state.settings.maxFileSizeMb} Mo par fichier
                </p>
              </div>
            </div>
            <ul className="mt-4 flex flex-col gap-2.5">
              {type.requiredDocuments.map((doc) => (
                <li key={doc.code} className="flex flex-col gap-1 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold">
                      {doc.label}
                      {!doc.required ? <span className="ml-2 text-[11.5px] font-medium text-[var(--muted)]">facultatif</span> : null}
                    </p>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-[var(--muted)]">{doc.description}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    {doc.accept.map((ext) => (
                      <span key={ext} className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold uppercase">
                        .{ext}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <InfoNote tone="warning">
                N’utilisez jamais de véritables pièces d’identité ou documents personnels. Utilisez uniquement des
                fichiers fictifs créés pour la démonstration.
              </InfoNote>
            </div>
          </Panel>
        </div>

        <div className="flex flex-col gap-5">
          <Panel className="p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-14 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                <DocumentTypeIcon icon={type.icon} className="size-7" />
              </span>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">En bref</p>
                <h2 className="text-[18px] font-semibold tracking-[-0.02em]">{type.shortName}</h2>
              </div>
            </div>
            <dl className="mt-5 flex flex-col gap-4 text-[13px]">
              <div className="flex items-start gap-2.5">
                <HugeiconsIcon icon={Clock01Icon} className="mt-0.5 size-4 shrink-0 text-[var(--muted)]" />
                <div>
                  <dt className="text-[var(--muted)]">Délai indicatif</dt>
                  <dd className="font-semibold">{type.processingDays} jours ouvrés (démonstration)</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-4 shrink-0 text-[var(--muted)]" />
                <div>
                  <dt className="text-[var(--muted)]">Frais indicatifs</dt>
                  <dd className="font-semibold">{type.demoFee > 0 ? `${type.demoFee.toLocaleString('fr-FR')} FCFA (fictif)` : 'Aucun frais'}</dd>
                  <dd className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">{type.feeNote}</dd>
                </div>
              </div>
            </dl>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="text-[18px] font-semibold tracking-[-0.02em]">Modes de récupération</h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {(Object.keys(RETRIEVAL_LABELS) as (keyof typeof RETRIEVAL_LABELS)[]).map((method) => {
                const allowed = type.allowedRetrievalMethods.includes(method)
                return (
                  <li
                    key={method}
                    className={`rounded-2xl border px-4 py-3 ${
                      allowed ? 'border-[var(--line)] bg-[var(--soft)]' : 'border-dashed border-[var(--line)] opacity-70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold">{RETRIEVAL_LABELS[method]}</span>
                      <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
                        {!allowed ? 'Non proposé' : method === 'digital' ? 'Opérationnel' : 'Non opérationnel'}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">{RETRIEVAL_DESCRIPTIONS[method]}</p>
                  </li>
                )
              })}
            </ul>
          </Panel>

          <div className="rounded-3xl border border-[var(--line)] bg-[var(--soft)] p-5">
            <p className="text-[13px] leading-relaxed text-[var(--muted)]">
              Le document remis à l’issue du parcours est un PDF portant la mention « DOCUMENT DE DÉMONSTRATION - SANS
              VALEUR OFFICIELLE ». Il ne constitue ni un diplôme ni une attestation officielle.
            </p>
            <Link href="/verification-document" className={`${secondaryButtonClass} mt-4`}>
              Page de vérification
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
