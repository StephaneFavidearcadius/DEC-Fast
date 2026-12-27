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
  { status: 'submitted' as const, date: '16 déc.' },
  { status: 'under_review' as const, date: '17 déc.' },
  { status: 'processing' as const, date: '18 déc.' },
  { status: 'document_preparation' as const, date: '19 déc.' },
  { status: 'available' as const, date: '22 déc.' },
]

function DocumentsPreview() {
  const { state } = useApp()
  if (!state) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden>
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="h-[230px] animate-pulse rounded-[var(--card-radius)] border border-[var(--line-strong)] bg-[var(--surface)] motion-reduce:animate-none"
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
          className="group flex flex-col rounded-[var(--card-radius)] border border-[var(--line-strong)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)] focus-visible:outline-none"
        >
          <span className="grid size-11 place-items-center rounded-[var(--control-radius)] bg-[var(--brand-soft)] text-[var(--brand-ink)]">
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

function TrackingPreview({ activeCount }: { activeCount: number }) {
  const stats = [
    { label: 'Types de documents', value: String(activeCount) },
    { label: 'Étapes de suivi', value: '6' },
    { label: 'Vérification', value: 'QR' },
  ]

  return (
    <aside aria-label="Aperçu du suivi d’une demande" className="relative min-w-0">
      <div className="overflow-hidden rounded-[22px] border-2 border-[#0f1f4b] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--popover-shadow)]">
        <div className="flex items-center justify-between gap-3 bg-[#0f1f4b] px-5 py-3 text-white">
          <p className="text-[11px] font-semibold tracking-[0.16em] uppercase">Aperçu du suivi</p>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--on-brand-muted)]">
            <span aria-hidden className="size-1.5 rounded-[var(--control-radius)] bg-[var(--on-brand-accent)]" />
            Dossier citoyen
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[20px] leading-tight font-semibold tracking-[-0.02em]">Diplôme du BEPC</h2>
              <p className="mt-1 text-[12.5px] text-[var(--muted)]">
                Référence <span className="font-semibold text-[var(--ink)]">DEC-2026-8K3M2P</span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 border border-[var(--brand-deep)] bg-[var(--brand-soft)] px-2.5 py-1 text-[12px] font-semibold text-[var(--brand-ink)]">
              <span aria-hidden className="size-1.5 rounded-[var(--control-radius)] bg-[var(--brand)]" />
              Disponible
            </span>
          </div>

          <div className="relative mt-5 border-t border-[var(--line-strong)] pt-3">
            <ol className="relative flex flex-col">
              {TRACK_PREVIEW.map((entry) => {
                const meta = STATUS_META[entry.status]
                return (
                  <li key={entry.status} className="flex items-start gap-3.5 py-2">
                    <span className="relative z-10 grid size-7 shrink-0 place-items-center rounded-[var(--control-radius)] border border-[var(--brand-deep)] bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                      <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                        <span className="text-[13.5px] leading-snug font-semibold">{meta.label}</span>
                        <span className="shrink-0 text-[11.5px] font-medium text-[var(--muted)] tabular-nums">
                          {entry.date}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[12px] leading-snug text-[var(--muted)]">{meta.description}</span>
                    </span>
                  </li>
                )
              })}
            </ol>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border border-[var(--brand-deep)] bg-[var(--brand-soft)] px-3.5 py-3 text-[12.5px] font-semibold text-[var(--brand-ink)]">
            <HugeiconsIcon icon={Download04Icon} className="size-4 shrink-0" />
            PDF prêt à télécharger
            <span className="ml-auto inline-flex items-center gap-1.5 border border-[var(--brand-deep)] bg-[var(--surface)] px-2.5 py-1 text-[11px]">
              <HugeiconsIcon icon={QrCode01Icon} className="size-3.5" />
              Vérifiable par QR
            </span>
          </div>
        </div>

        <dl className="grid grid-cols-3 border-t-2 border-[#0f1f4b] bg-[var(--surface)]">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`flex flex-col-reverse px-2 py-3 text-center ${
                index < stats.length - 1 ? 'border-r border-[var(--line-strong)]' : ''
              }`}
            >
              <dt className="mt-1 text-[11px] leading-tight font-medium text-[var(--muted)]">{stat.label}</dt>
              <dd className="text-[21px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  )
}

export function LandingView() {
  const { state } = useApp()
  const activeCount = state ? state.documentTypes.filter((type) => type.isActive).length : 4

  return (
    <div className="-mt-16 bg-[var(--surface)]">
      <section className="dec-hero relative overflow-hidden">
        <div className="relative mx-auto w-full max-w-[1240px] px-4 pt-28 pb-14 sm:px-6 lg:px-8 lg:pt-32 lg:pb-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-12">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[var(--on-brand-muted)] uppercase">
                <span aria-hidden className="size-1.5 rounded-[var(--control-radius)] bg-[var(--on-brand-accent)]" />
                Diplômes et attestations en ligne
              </p>
              <h1 className="mt-4 max-w-[680px] text-[40px] leading-[1.02] font-semibold tracking-[-0.045em] text-[var(--on-brand)] sm:text-[54px] xl:text-[64px]">
                Vos diplômes et attestations,{' '}
                <span className="text-[var(--on-brand-accent)]">sans file d’attente.</span>
              </h1>
              <p className="mt-5 max-w-[560px] text-[16px] leading-relaxed text-[var(--on-brand-muted)]">
                DEC Fast vous permet de demander vos documents scolaires, de transmettre vos pièces et de suivre chaque
                étape jusqu’au téléchargement de votre document.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/connexion" className="dec-btn dec-btn-on-brand dec-btn-lg">
                  Espace citoyen
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
                </Link>
                <Link href="/documents" className="dec-btn dec-btn-on-brand-outline dec-btn-lg">
                  Voir les documents
                </Link>
              </div>
              <ul className="mt-8 flex flex-col gap-2.5 text-[13px] text-[var(--on-brand-muted)] sm:flex-row sm:flex-wrap sm:gap-x-6">
                {['Suivi de chaque étape', 'Document vérifiable par QR code', 'Téléchargement au format PDF'].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0 text-[var(--on-brand-accent)]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <TrackingPreview activeCount={activeCount} />
          </div>
        </div>
      </section>

      <section id="parcours" className="mx-auto w-full max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <SectionHeading
          eyebrow="Parcours"
          title="Un dossier clair, du dépôt au document"
          description="Chaque étape est visible par le citoyen et tracée pour l’administration. Les rôles et permissions sont contrôlés à chaque action."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <Panel key={step.number} className="flex flex-col bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="grid size-11 place-items-center rounded-[var(--control-radius)] bg-[var(--brand-soft)] text-[var(--brand-ink)]">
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

      <section id="catalogue" className="border-y border-[var(--line)] bg-[var(--canvas)]">
        <div className="mx-auto w-full max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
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
        </div>
      </section>

      <section id="verification" className="mx-auto w-full max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-6 rounded-[24px] border border-[var(--line-strong)] bg-[var(--surface)] p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Vérification"
              title="Un document vérifiable en un instant"
              description="Saisissez la référence ou le jeton présent dans le QR code pour contrôler l’authenticité d’un document, sans afficher de donnée personnelle."
            />
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/verification-document" className={`${primaryButtonClass} dec-btn-lg`}>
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
              <li key={item.title} className="flex items-start gap-3.5 rounded-[var(--card-radius)] border border-[var(--line-strong)] bg-[var(--surface)] p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-[var(--control-radius)] bg-[var(--brand-soft)] text-[var(--brand-ink)]">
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

      <section className="mx-auto w-full max-w-[1240px] px-4 pt-0 pb-12 sm:px-6 lg:px-8 lg:pb-16">
        <div className="flex flex-col gap-6 rounded-[24px] border border-[var(--brand-ink)] bg-[var(--brand-deep)] p-6 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[var(--on-brand-muted)] uppercase">
              Prêt à commencer ?
            </p>
            <h2 className="mt-2 text-[28px] leading-[1.08] font-semibold tracking-[-0.035em] sm:text-[36px]">
              Déposez votre demande en quelques minutes.
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-[var(--on-brand-muted)]">
              Connectez-vous à votre espace citoyen pour déposer votre dossier et suivre son traitement.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/connexion" className="dec-btn dec-btn-on-brand dec-btn-lg">
              Espace citoyen
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
