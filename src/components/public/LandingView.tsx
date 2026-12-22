'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Download04Icon,
  FileValidationIcon,
  IdentityCardIcon,
  QrCode01Icon,
  Search01Icon,
  ShieldCheckIcon,
  Upload04Icon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { useApp } from '@/components/providers/AppProvider'
import { DocumentTypeIcon } from '@/components/shared/document-type-icon'
import { DemoBadge, InfoNote, Panel, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { STATUS_META } from '@/lib/decfast/workflow'

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[var(--brand-ink)] uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-[28px] leading-[1.08] font-semibold tracking-[-0.035em] sm:text-[36px]">{title}</h2>
      {description ? <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--muted)]">{description}</p> : null}
    </div>
  )
}

const STEPS: { number: string; title: string; text: string; icon: ReactNode }[] = [
  {
    number: '01',
    title: 'Identifiez-vous',
    text: 'Saisissez un NPI fictif puis le code OTP de test affiché à l’écran. Aucun SMS n’est envoyé et aucun numéro n’est demandé.',
    icon: <HugeiconsIcon icon={IdentityCardIcon} className="size-5" />,
  },
  {
    number: '02',
    title: 'Déposez votre demande',
    text: 'Choisissez un type de document, renseignez le formulaire adapté et transmettez des pièces justificatives fictives.',
    icon: <HugeiconsIcon icon={Upload04Icon} className="size-5" />,
  },
  {
    number: '03',
    title: 'Suivez le traitement',
    text: 'Un agent prend le dossier en charge, vérifie les pièces, peut demander un complément, accepter ou rejeter la demande.',
    icon: <HugeiconsIcon icon={Clock01Icon} className="size-5" />,
  },
  {
    number: '04',
    title: 'Téléchargez et vérifiez',
    text: 'Quand le document est disponible, téléchargez le PDF de démonstration et scannez son QR code vers la page de vérification.',
    icon: <HugeiconsIcon icon={Download04Icon} className="size-5" />,
  },
]

const LIMITS = [
  'Aucune connexion à l’ANIP, à la DEC, à une base d’examens ou à un service public.',
  'Aucune vérification réelle de l’identité : le NPI est fictif et ne prouve rien.',
  'Aucun SMS réel, aucun fournisseur SMS, aucun e-mail transactionnel.',
  'Aucun paiement, aucun frais officiel et aucune signature électronique officielle.',
  'Le PDF produit porte la mention « DOCUMENT DE DÉMONSTRATION - SANS VALEUR OFFICIELLE ».',
  'La livraison et le retrait physiques sont configurables mais non opérationnels dans ce MVP.',
]

const TRACK_PREVIEW = [
  { status: 'submitted' as const, date: '18 déc.' },
  { status: 'under_review' as const, date: '19 déc.' },
  { status: 'processing' as const, date: '21 déc.' },
  { status: 'document_preparation' as const, date: '16 déc.' },
  { status: 'available' as const, date: '19 déc.' },
]

function DocumentsPreview() {
  const { state } = useApp()
  if (!state) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden>
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="h-[230px] animate-pulse rounded-3xl border border-[var(--line)] bg-[var(--surface)] motion-reduce:animate-none" />
        ))}
      </div>
    )
  }
  const activeTypes = state.documentTypes.filter((type) => type.isActive)
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {activeTypes.map((type) => (
        <Link
          key={type.id}
          href={`/documents/${type.code}`}
          className="group flex flex-col rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)] focus-visible:outline-none"
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
            <DocumentTypeIcon icon={type.icon} />
          </span>
          <span className="mt-4 text-[11px] font-semibold tracking-[0.12em] text-[var(--muted)] uppercase">{type.category}</span>
          <h3 className="mt-1.5 text-[17px] leading-snug font-semibold tracking-[-0.015em]">{type.name}</h3>
          <p className="mt-2 line-clamp-3 flex-1 text-[13px] leading-relaxed text-[var(--muted)]">{type.description}</p>
          <span className="mt-4 flex items-center justify-between gap-2 text-[12.5px] font-semibold text-[var(--brand-ink)]">
            <span>Délai indicatif : {type.processingDays} jours</span>
            <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      ))}
    </div>
  )
}

function DemoCredentials() {
  const { state } = useApp()
  if (!state) return null
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
            <HugeiconsIcon icon={IdentityCardIcon} className="size-4" />
          </span>
          <h3 className="text-[14px] font-semibold">Compte citoyen de démonstration</h3>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
          <dt className="text-[var(--muted)]">NPI fictif</dt>
          <dd className="font-semibold tabular-nums">9900000000001</dd>
          <dt className="text-[var(--muted)]">Autre NPI fictif</dt>
          <dd className="font-semibold tabular-nums">9900000000002</dd>
          <dt className="text-[var(--muted)]">Code OTP de test</dt>
          <dd className="font-semibold tabular-nums">{state.settings.demoOtpCode}</dd>
        </dl>
        <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
          Le code de test est affiché à l’écran après la saisie du NPI. Aucun numéro de téléphone n’est demandé.
        </p>
        <Link href="/connexion" className={`${primaryButtonClass} mt-4`}>
          Ouvrir l’espace citoyen
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
            <HugeiconsIcon icon={ShieldCheckIcon} className="size-4" />
          </span>
          <h3 className="text-[14px] font-semibold">Comptes agent et administrateur</h3>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
          <dt className="text-[var(--muted)]">Agent</dt>
          <dd className="font-semibold break-all">agent@decfast.demo</dd>
          <dt className="text-[var(--muted)]">Administrateur</dt>
          <dd className="font-semibold break-all">admin@decfast.demo</dd>
          <dt className="text-[var(--muted)]">Mot de passe</dt>
          <dd className="font-semibold">DecFast2026!</dd>
        </dl>
        <p className="mt-3 text-[12px] leading-relaxed text-[var(--muted)]">
          L’agent traite les demandes. L’administrateur gère aussi les types de documents, les comptes et le journal
          d’audit.
        </p>
        <Link href="/connexion/agent" className={`${secondaryButtonClass} mt-4`}>
          Ouvrir l’espace agent
        </Link>
      </div>
    </div>
  )
}

export function LandingView() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:px-8 lg:py-20">
          <div className="min-w-0">
            <DemoBadge>Projet indépendant de démonstration</DemoBadge>
            <h1 className="mt-5 max-w-[680px] text-[40px] leading-[1.02] font-semibold tracking-[-0.045em] sm:text-[54px] xl:text-[64px]">
              Vos diplômes et attestations, <span className="text-[var(--brand)]">sans file d’attente.</span>
            </h1>
            <p className="mt-5 max-w-[560px] text-[16px] leading-relaxed text-[var(--muted)]">
              DEC Fast montre comment un citoyen peut demander un document scolaire, transmettre ses pièces et suivre
              chaque étape jusqu’au téléchargement d’un PDF de démonstration.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/connexion" className={`${primaryButtonClass} h-12 px-6 text-[15px]`}>
                Commencer une demande
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
              </Link>
              <Link href="/documents" className={`${secondaryButtonClass} h-12 px-6 text-[15px]`}>
                Voir les documents
              </Link>
            </div>
            <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
              <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-[var(--brand)]" />
              <span>
                Démonstration 100 % fictive : aucun SMS réel, aucun paiement et aucun document officiel. Sans lien avec la
                DEC, l’ANIP ou l’État béninois.
              </span>
            </p>
          </div>

          <div className="relative min-w-0">
            <div className="rounded-[28px] border border-[var(--line)] bg-[var(--canvas)] p-4 sm:p-5">
              <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">Aperçu du suivi</p>
                    <h2 className="mt-1.5 text-[19px] font-semibold tracking-[-0.02em]">Diplôme du BEPC</h2>
                    <p className="mt-0.5 text-[13px] text-[var(--muted)]">
                      Référence <span className="font-semibold text-[var(--ink)]">DEC-2026-8K3M2P</span>
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-2.5 py-1 text-[12px] font-semibold text-[var(--brand-ink)]">
                    <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
                    Disponible
                  </span>
                </div>
                <ol className="mt-5 flex flex-col gap-3">
                  {TRACK_PREVIEW.map((entry) => {
                    const meta = STATUS_META[entry.status]
                    return (
                      <li key={entry.status} className="flex items-center gap-3">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                          <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13.5px] font-semibold">{meta.label}</span>
                          <span className="block text-[12px] text-[var(--muted)]">{meta.description}</span>
                        </span>
                        <span className="shrink-0 text-[11.5px] text-[var(--faint)] tabular-nums">{entry.date}</span>
                      </li>
                    )
                  })}
                </ol>
                <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--brand-soft)] bg-[var(--brand-soft)] px-3.5 py-3 text-[12.5px] font-semibold text-[var(--brand-ink)]">
                  <HugeiconsIcon icon={Download04Icon} className="size-4" />
                  PDF de démonstration prêt
                  <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-2.5 py-1 text-[11px]">
                    <HugeiconsIcon icon={QrCode01Icon} className="size-3.5" />
                    Vérifiable par QR
                  </span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {[
                  { label: 'Types de documents', value: '4' },
                  { label: 'Étapes de suivi', value: '6' },
                  { label: 'Données réelles', value: '0' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-3 py-3 text-center">
                    <p className="text-[22px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{stat.value}</p>
                    <p className="mt-1.5 text-[11.5px] leading-tight text-[var(--muted)]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Parcours de démonstration"
          title="Un dossier clair, du dépôt au document"
          description="Chaque étape est visible par le citoyen et tracée pour l’administration. Les rôles et permissions sont contrôlés à chaque action."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <Panel key={step.number} className="flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="grid size-11 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">{step.icon}</span>
                <span className="text-[13px] font-semibold text-[var(--faint)] tabular-nums">{step.number}</span>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.015em]">{step.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--muted)]">{step.text}</p>
            </Panel>
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto w-full max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Catalogue"
              title="Documents disponibles"
              description="Les types de documents, leurs champs et leurs pièces requises sont configurables depuis le back-office."
            />
            <Link href="/documents" className={`${secondaryButtonClass} self-start sm:self-auto`}>
              Tout le catalogue
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
            </Link>
          </div>
          <div className="mt-8">
            <DocumentsPreview />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          <div>
            <SectionHeading
              eyebrow="Essayer la démonstration"
              title="Deux comptes citoyens, un agent, un administrateur"
              description="Les identifiants ci-dessous sont fictifs et réservés à la démonstration locale. Les données restent dans ce navigateur."
            />
            <div className="mt-6 flex flex-col gap-3">
              <Link href="/verification-document" className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3.5 transition-colors hover:border-[var(--brand)]">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                  <HugeiconsIcon icon={FileValidationIcon} className="size-4.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] font-semibold">Vérifier un document de démonstration</span>
                  <span className="block text-[12px] text-[var(--muted)]">Par référence ou par jeton présent dans le QR code.</span>
                </span>
                <HugeiconsIcon icon={Search01Icon} className="size-4 shrink-0 text-[var(--muted)]" />
              </Link>
              <InfoNote>
                Exemple de document valide : <span className="font-semibold text-[var(--ink)]">DEC-DOC-2026-8K3M2P</span>.
                Aucune donnée personnelle n’est affichée sur la page publique de vérification.
              </InfoNote>
            </div>
          </div>
          <DemoCredentials />
        </div>
      </section>

      <section className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto grid w-full max-w-[1240px] gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-8">
          <SectionHeading
            eyebrow="Cadre honnête"
            title="Ce que cette démonstration ne fait pas"
            description="DEC Fast est un MVP indépendant. Il ne remplace aucune démarche officielle et n’invente aucune règle administrative."
          />
          <ul className="grid gap-3 sm:grid-cols-2">
            {LIMITS.map((limit) => (
              <li key={limit} className="flex items-start gap-2.5 rounded-2xl border border-[var(--line)] bg-[var(--canvas)] px-4 py-3.5 text-[13px] leading-relaxed text-[var(--muted)]">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                <span>{limit}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-[28px] border border-[var(--brand-deep)] bg-[var(--brand)] p-6 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-white/75 uppercase">Prêt à essayer ?</p>
            <h2 className="mt-2 text-[28px] leading-[1.08] font-semibold tracking-[-0.035em] sm:text-[36px]">
              Déposez une demande fictive en quelques minutes.
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-white/80">
              Connectez-vous avec le NPI fictif 9900000000001 et le code OTP de test affiché à l’écran.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/connexion"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-[var(--brand-ink)] transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand)]"
            >
              Espace citoyen
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
            </Link>
            <Link
              href="/connexion/agent"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/40 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand)]"
            >
              Espace agent
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
