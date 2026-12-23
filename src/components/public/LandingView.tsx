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
import { Panel, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { STATUS_META } from '@/lib/decfast/workflow'
import type { DocumentType } from '@/lib/decfast/types'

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
    text: 'Connectez-vous avec votre numéro personnel d’identification et le code à usage unique affiché à l’écran.',
    icon: <HugeiconsIcon icon={IdentityCardIcon} className="size-5" />,
  },
  {
    number: '02',
    title: 'Déposez votre demande',
    text: 'Choisissez un type de document, renseignez le formulaire adapté et transmettez vos pièces justificatives.',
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
    text: 'Quand le document est disponible, téléchargez votre PDF et contrôlez son authenticité grâce au QR code.',
    icon: <HugeiconsIcon icon={Download04Icon} className="size-5" />,
  },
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
          <div
            key={index}
            className="h-[230px] animate-pulse rounded-3xl border border-[var(--line)] bg-white motion-reduce:animate-none"
          />
        ))}
      </div>
    )
  }
  const activeTypes: DocumentType[] = state.documentTypes.filter((type) => type.isActive)
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {activeTypes.map((type) => (
        <Link
          key={type.id}
          href={`/documents/${type.code}`}
          className="group flex flex-col rounded-3xl border border-[var(--line)] bg-white p-5 transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:outline-none"
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
            <DocumentTypeIcon icon={type.icon} />
          </span>
          <span className="mt-4 text-[11px] font-semibold tracking-[0.12em] text-[var(--muted)] uppercase">
            {type.category}
          </span>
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

export function LandingView() {
  const { state } = useApp()
  const activeCount = state ? state.documentTypes.filter((type) => type.isActive).length : 4

  return (
    <div className="bg-white">
      <section className="mx-auto w-full max-w-[1240px] px-4 pt-12 pb-14 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
              <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
              Diplômes et attestations en ligne
            </p>
            <h1 className="mt-4 max-w-[680px] text-[40px] leading-[1.02] font-semibold tracking-[-0.045em] sm:text-[54px] xl:text-[64px]">
              Vos diplômes et attestations, <span className="text-[var(--brand)]">sans file d’attente.</span>
            </h1>
            <p className="mt-5 max-w-[560px] text-[16px] leading-relaxed text-[var(--muted)]">
              DEC Fast vous permet de demander vos documents scolaires, de transmettre vos pièces et de suivre chaque
              étape jusqu’au téléchargement de votre document.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/connexion" className={`${primaryButtonClass} h-12 px-6 text-[15px]`}>
                Espace citoyen
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
              </Link>
              <Link href="/documents" className={`${secondaryButtonClass} h-12 px-6 text-[15px]`}>
                Voir les documents
              </Link>
            </div>
            <ul className="mt-8 flex flex-col gap-2.5 text-[13px] text-[var(--muted)] sm:flex-row sm:flex-wrap sm:gap-x-6">
              {['Suivi de chaque étape', 'Document vérifiable par QR code', 'Téléchargement au format PDF'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0 text-[var(--brand)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative min-w-0">
            <div className="rounded-[28px] border border-[var(--line)] bg-white p-4 shadow-[0_18px_50px_rgba(11,15,25,0.06)] sm:p-5">
              <div className="rounded-3xl border border-[var(--line)] bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">
                      Aperçu du suivi
                    </p>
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
                  PDF prêt à télécharger
                  <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px]">
                    <HugeiconsIcon icon={QrCode01Icon} className="size-3.5" />
                    Vérifiable par QR
                  </span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {[
                  { label: 'Types de documents', value: String(activeCount) },
                  { label: 'Étapes de suivi', value: '6' },
                  { label: 'Vérification', value: 'QR' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-[var(--line)] bg-white px-3 py-3 text-center">
                    <p className="text-[22px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{stat.value}</p>
                    <p className="mt-1.5 text-[11.5px] leading-tight text-[var(--muted)]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <SectionHeading
          eyebrow="Parcours"
          title="Un dossier clair, du dépôt au document"
          description="Chaque étape est visible par le citoyen et tracée pour l’administration. Les rôles et permissions sont contrôlés à chaque action."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <Panel key={step.number} className="flex flex-col bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="grid size-11 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                  {step.icon}
                </span>
                <span className="text-[13px] font-semibold text-[var(--faint)] tabular-nums">{step.number}</span>
              </div>
              <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.015em]">{step.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--muted)]">{step.text}</p>
            </Panel>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Catalogue"
            title="Documents disponibles"
            description="Choisissez votre document, renseignez le formulaire adapté et joignez les pièces demandées."
          />
          <Link href="/documents" className={`${secondaryButtonClass} self-start sm:self-auto`}>
            Tout le catalogue
            <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
          </Link>
        </div>
        <div className="mt-8">
          <DocumentsPreview />
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-6 rounded-[28px] border border-[var(--brand-soft)] bg-white p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Vérification"
              title="Un document vérifiable en un instant"
              description="Saisissez la référence ou le jeton présent dans le QR code pour contrôler l’authenticité d’un document, sans afficher de donnée personnelle."
            />
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/verification-document" className={`${primaryButtonClass} h-12 px-6 text-[15px]`}>
                <HugeiconsIcon icon={Search01Icon} className="size-4" />
                Vérifier un document
              </Link>
            </div>
          </div>
          <ul className="flex flex-col gap-4">
            {[
              {
                icon: FileValidationIcon,
                title: 'Par référence ou par QR code',
                text: 'Chaque document délivré porte une référence unique et un QR code.',
              },
              {
                icon: ShieldCheckIcon,
                title: 'Sans donnée personnelle',
                text: 'La page publique confirme uniquement la validité et le type de document.',
              },
            ].map((item) => (
              <li key={item.title} className="flex items-start gap-3.5 rounded-2xl border border-[var(--line)] bg-white p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                  <HugeiconsIcon icon={item.icon} className="size-[18px]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold">{item.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-[var(--muted)]">{item.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-6 rounded-[28px] border border-[var(--brand-deep)] bg-[var(--brand)] p-6 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-white/75 uppercase">Prêt à commencer ?</p>
            <h2 className="mt-2 text-[28px] leading-[1.08] font-semibold tracking-[-0.035em] sm:text-[36px]">
              Déposez votre demande en quelques minutes.
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-white/80">
              Connectez-vous à votre espace citoyen pour déposer votre dossier et suivre son traitement.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/connexion"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-[var(--brand-ink)] transition-colors hover:bg-blue-50 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand)] focus-visible:outline-none"
            >
              Espace citoyen
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
