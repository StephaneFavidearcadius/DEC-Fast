'use client'

import { ArrowRight, ChevronDown, CircleCheck, Clock, Download, FileCheck2, IdCard, QrCode, Search, ShieldCheck, Upload } from 'lucide-react'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'

import { Button } from '@/components/controls'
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
    icon: <IdCard className="size-5" />,
  },
  {
    number: '02',
    title: 'Déposez votre demande',
    text: 'Choisissez un type de document, renseignez le formulaire adapté et transmettez vos pièces justificatives.',
    icon: <Upload className="size-5" />,
  },
  {
    number: '03',
    title: 'Suivez le traitement',
    text: 'Un agent prend le dossier en charge, vérifie les pièces, peut demander un complément, accepter ou rejeter la demande.',
    icon: <Clock className="size-5" />,
  },
  {
    number: '04',
    title: 'Téléchargez et vérifiez',
    text: 'Quand le document est disponible, téléchargez votre PDF et contrôlez son authenticité grâce au QR code.',
    icon: <Download className="size-5" />,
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
          data-reveal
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
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      ))}
    </div>
  )
}

function TrackingPreview({ activeCount }: { activeCount: number }) {
  const current = TRACK_PREVIEW[TRACK_PREVIEW.length - 1]
  const first = TRACK_PREVIEW[0]
  const currentMeta = STATUS_META[current.status]
  const stats = [
    { label: 'Types de documents', value: String(activeCount) },
    { label: 'Étapes de suivi', value: '6' },
    { label: 'Vérification', value: 'QR' },
  ]

  return (
    <aside aria-label="Aperçu du suivi d’une demande" className="relative min-w-0" data-reveal>
      <div
        aria-hidden
        className="absolute -right-3 -bottom-4 hidden h-full w-full rounded-[26px] border border-[rgba(255,255,255,0.24)] bg-[rgba(255,255,255,0.07)] sm:block"
      />
      <div className="relative overflow-hidden rounded-[24px] border border-[rgba(255,255,255,0.7)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--dialog-shadow)]">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface-2)] px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-[var(--control-radius)] bg-[var(--brand-soft)] text-[var(--brand-ink)]">
              <FileCheck2 className="size-4" aria-hidden />
            </span>
            <p className="truncate text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
              Aperçu du suivi
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--muted)]">
            <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
            Dossier citoyen
          </span>
        </div>

        <div className="p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[var(--faint)] uppercase">Document scolaire</p>
              <h2 className="mt-1 text-[21px] leading-tight font-semibold tracking-[-0.025em]">Diplôme du BEPC</h2>
              <p className="mt-1.5 text-[12.5px] text-[var(--muted)]">
                Référence <span className="font-mono font-semibold text-[var(--ink)]">DEC-2026-8K3M2P</span>
              </p>
            </div>
            <span className="grid size-12 shrink-0 place-items-center rounded-[var(--card-radius)] bg-[var(--brand-soft)] text-[var(--brand-ink)]">
              <DocumentTypeIcon icon="diploma" className="size-6" />
            </span>
          </div>

          <div className="mt-5 rounded-[18px] border border-[var(--brand-soft)] bg-[var(--brand-soft)] p-4">
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--brand)] text-white shadow-[var(--control-shadow)]">
                <CircleCheck className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <p className="text-[15px] font-semibold text-[var(--brand-ink)]">{currentMeta.label}</p>
                  <span className="rounded-[var(--control-radius)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--brand-ink)] tabular-nums">
                    Étape 5 / 6
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--brand-ink)]">{currentMeta.description}</p>
              </div>
            </div>
            <div className="mt-4" aria-hidden>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5, 6].map((segment) => (
                  <span
                    key={segment}
                    className={`h-1.5 flex-1 rounded-full ${
                      segment <= (currentMeta.step ?? 0) ? 'bg-[var(--brand)]' : 'bg-[var(--line-strong)]'
                    }`}
                  />
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-medium text-[var(--brand-ink)]">
                <span>Dépôt le {first.date}</span>
                <span>Disponible le {current.date}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-[var(--card-radius)] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-[var(--control-radius)] bg-[var(--brand)] text-white">
                <Download className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-[12.5px] font-semibold">PDF prêt</span>
                <span className="block text-[11px] leading-snug text-[var(--muted)]">Téléchargement immédiat</span>
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-[var(--card-radius)] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-[var(--control-radius)] bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                <QrCode className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-[12.5px] font-semibold">Vérifiable par QR</span>
                <span className="block text-[11px] leading-snug text-[var(--muted)]">Contrôle public en ligne</span>
              </span>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-px border-t border-[var(--line)] bg-[var(--line)]">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse bg-[var(--surface-2)] px-2 py-3 text-center">
              <dt className="mt-1 text-[11px] leading-tight font-medium text-[var(--muted)]">{stat.label}</dt>
              <dd className="text-[20px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  )
}

const FAQ_ITEMS = [
  {
    question: 'Quels documents peut-on demander ?',
    answer:
      'Le catalogue DEC Fast regroupe le CEP, le BEPC, l’attestation de réussite et le relevé de notes. Chaque fiche précise les conditions, le délai indicatif et les pièces à joindre.',
  },
  {
    question: 'Comment accéder à mon espace citoyen ?',
    answer:
      'Saisissez votre numéro personnel d’identification (NPI), puis le code à usage unique affiché à l’écran dans cette démonstration. Vous retrouvez ensuite vos demandes, leurs statuts et vos notifications.',
  },
  {
    question: 'Quelles pièces justificatives faut-il fournir ?',
    answer:
      'Les pièces dépendent du document choisi : pièce d’identité, attestation de réussite ou certificat de scolarité par exemple. Les formats acceptés et la taille maximale sont indiqués à l’étape de dépôt.',
  },
  {
    question: 'Comment suivre l’avancement de ma demande ?',
    answer:
      'Chaque changement de statut est visible dans votre espace citoyen et dans l’historique du dossier. Vous êtes notifié lorsqu’un agent prend la demande en charge, demande un complément ou met le document à disposition.',
  },
  {
    question: 'Que faire si un complément est demandé ?',
    answer:
      'Ouvrez votre demande pour lire l’observation de l’agent, ajoutez les pièces ou précisions attendues, puis attendez la reprise de la vérification.',
  },
  {
    question: 'Comment vérifier un document ?',
    answer:
      'La page de vérification publique contrôle une référence ou le jeton contenu dans le QR code. Elle confirme uniquement la validité et le type du document, sans afficher de donnée personnelle. Les PDF produits portent la mention de démonstration et n’ont aucune valeur officielle.',
  },
]

function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <ul className="flex min-w-0 flex-col gap-3">
      {FAQ_ITEMS.map((item, index) => {
        const open = openIndex === index
        const panelId = `faq-panel-${index}`
        const buttonId = `faq-button-${index}`
        return (
          <li
            key={item.question}
            className="dec-faq-item"
            data-open={open ? 'true' : 'false'}
            data-reveal
            onMouseEnter={() => {
              if (typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
                setOpenIndex(index)
              }
            }}
          >
            <h3>
              <Button
                id={buttonId}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex((current) => (current === index ? null : index))}
                className="dec-faq-trigger"
              >
                <span className="min-w-0">{item.question}</span>
                <span className="dec-faq-chevron" aria-hidden>
                  <ChevronDown className="size-4" />
                </span>
              </Button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!open}
              className="dec-faq-panel"
              data-open={open ? 'true' : 'false'}
            >
              <div className="min-h-0 overflow-hidden">
                <p className="px-4 pb-4 text-[13px] leading-relaxed text-[var(--muted)] sm:px-5 sm:pb-5">{item.answer}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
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
                  <ArrowRight className="size-4" />
                </Link>
                <Link href="/documents" className="dec-btn dec-btn-on-brand-outline dec-btn-lg">
                  Voir les documents
                </Link>
              </div>
              <ul className="mt-8 flex flex-col gap-2.5 text-[13px] text-[var(--on-brand-muted)] sm:flex-row sm:flex-wrap sm:gap-x-6">
                {['Suivi de chaque étape', 'Document vérifiable par QR code', 'Téléchargement au format PDF'].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CircleCheck className="size-4 shrink-0 text-[var(--on-brand-accent)]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <TrackingPreview activeCount={activeCount} />
          </div>
        </div>
      </section>

      <section id="parcours" className="mx-auto w-full max-w-[1240px] scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <SectionHeading
          eyebrow="Parcours"
          title="Un dossier clair, du dépôt au document"
          description="Chaque étape est visible par le citoyen et tracée pour l’administration. Les rôles et permissions sont contrôlés à chaque action."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <Panel key={step.number} className="flex flex-col bg-[var(--surface)] p-5" data-reveal>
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

      <section id="catalogue" className="scroll-mt-24 border-y border-[var(--line)] bg-[var(--canvas)]">
        <div className="mx-auto w-full max-w-[1240px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Catalogue"
              title="Documents disponibles"
              description="Choisissez votre document, renseignez le formulaire adapté et joignez les pièces demandées."
            />
            <Link href="/documents" className={`${secondaryButtonClass} self-start sm:self-auto`}>
              Tout le catalogue
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-8">
            <DocumentsPreview />
          </div>
        </div>
      </section>

      <section id="verification" className="mx-auto w-full max-w-[1240px] scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-6 rounded-[24px] border border-[var(--line-strong)] bg-[var(--surface)] p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-center" data-reveal>
          <div>
            <SectionHeading
              eyebrow="Vérification"
              title="Un document vérifiable en un instant"
              description="Saisissez la référence ou le jeton présent dans le QR code pour contrôler l’authenticité d’un document, sans afficher de donnée personnelle."
            />
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/verification-document" className={`${primaryButtonClass} dec-btn-lg`}>
                <Search className="size-4" />
                Vérifier un document
              </Link>
            </div>
          </div>
          <ul className="flex flex-col gap-4">
            {[
              {
                icon: FileCheck2,
                title: 'Par référence ou par QR code',
                text: 'Chaque document délivré porte une référence unique et un QR code.',
              },
              {
                icon: ShieldCheck,
                title: 'Sans donnée personnelle',
                text: 'La page publique confirme uniquement la validité et le type de document.',
              },
            ].map((item) => {
              const ItemIcon = item.icon
              return (
              <li key={item.title} className="flex items-start gap-3.5 rounded-[var(--card-radius)] border border-[var(--line-strong)] bg-[var(--surface)] p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-[var(--control-radius)] bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                  <ItemIcon className="size-[18px]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold">{item.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-[var(--muted)]">{item.text}</span>
                </span>
              </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section id="faq" className="mx-auto w-full max-w-[1240px] scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-12">
          <div className="min-w-0">
            <SectionHeading
              eyebrow="FAQ"
              title="Questions fréquentes"
              description="Les réponses aux questions les plus courantes sur le dépôt, le suivi et la vérification de vos documents."
            />
            <div className="mt-6 rounded-[var(--card-radius)] border border-[var(--line-strong)] bg-[var(--canvas)] p-4">
              <p className="text-[13px] font-semibold">Vous cherchez un document précis ?</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Consultez les conditions, délais et pièces demandées pour chaque document du catalogue.
              </p>
              <Link href="/documents" className={`${secondaryButtonClass} dec-btn-sm mt-3`}>
                Parcourir le catalogue
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
          <div className="min-w-0">
            <FaqSection />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-4 pt-0 pb-12 sm:px-6 lg:px-8 lg:pb-16">
        <div
          className="flex flex-col gap-6 rounded-[24px] border border-[var(--brand-ink)] bg-[var(--brand-deep)] p-6 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between"
          data-reveal
        >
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
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
