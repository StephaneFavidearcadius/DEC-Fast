'use client'

import { ArrowLeft, CircleCheck, Clock, FileCheck2, IdCard, ShieldCheck, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { backLinkClass } from '@/components/layout/ui'
import { Brand } from '@/components/layout/theme-options'

const HIGHLIGHTS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: IdCard,
    title: 'Identification par NPI et code OTP',
    text: 'Saisissez votre numéro personnel d’identification, puis le code à usage unique affiché à l’écran.',
  },
  {
    icon: FileCheck2,
    title: 'Suivi transparent de chaque demande',
    text: 'Dépôt des pièces, vérification par un agent, complément éventuel, acceptation, préparation puis mise à disposition.',
  },
  {
    icon: ShieldCheck,
    title: 'Document vérifiable par QR code',
    text: 'Chaque document délivré peut être contrôlé depuis la page publique de vérification, sans donnée personnelle.',
  },
]

export function AuthShell({ children, mode = 'citizen' }: { children: ReactNode; mode?: 'citizen' | 'staff' }) {
  return (
    <div className="min-h-screen bg-[var(--canvas)] p-2.5 text-[var(--ink)] sm:p-4 lg:p-5">
      <div className="mx-auto flex min-h-[calc(100dvh-1.25rem)] w-full max-w-[1440px] flex-col overflow-hidden rounded-[var(--hero-radius)] border border-[var(--line)] bg-[var(--surface)] shadow-[var(--panel-shadow)] sm:min-h-[calc(100dvh-2rem)] lg:grid lg:min-h-[calc(100dvh-2.5rem)] lg:grid-cols-[minmax(0,1.04fr)_minmax(0,1fr)] lg:p-2.5">
        <aside className="dec-auth-panel hidden min-w-0 flex-col justify-between p-8 lg:flex xl:p-12">
          <Link
            href="/"
            aria-label="DEC Fast, retour à l’accueil"
            className="inline-flex min-h-11 w-fit items-center rounded-[var(--control-radius)] focus-visible:ring-2 focus-visible:ring-[var(--on-brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--brand-deep)] focus-visible:outline-none"
          >
            <Brand tone="on-brand" />
          </Link>

          <div className="max-w-[480px] py-10">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold tracking-[0.16em] text-[var(--on-brand-muted)] uppercase">
              <span aria-hidden className="size-1.5 rounded-[var(--control-radius)] bg-[var(--on-brand-accent)]" />
              {mode === 'staff' ? 'Espace agent et administration' : 'Espace citoyen'}
            </p>
            <p className="mt-4 text-[40px] leading-[1.02] font-semibold tracking-[-0.04em] xl:text-[52px]">
              {mode === 'staff'
                ? 'Traitez les demandes, de la vérification à la délivrance.'
                : 'Vos diplômes et attestations, suivis étape par étape.'}
            </p>
            <p className="mt-5 max-w-[420px] text-[15px] leading-relaxed text-[var(--on-brand-muted)]">
              DEC Fast centralise vos demandes de documents scolaires : dépôt du dossier, suivi du traitement et
              téléchargement du document une fois disponible.
            </p>

            <ul className="mt-9 flex flex-col gap-5">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.title} className="flex items-start gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-[var(--control-radius)] border border-[rgba(255,255,255,0.18)] bg-[rgba(255,255,255,0.12)] text-[var(--on-brand)]">
                      <Icon className="size-[18px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-semibold">{item.title}</span>
                      <span className="mt-0.5 block text-[13px] leading-relaxed text-[var(--on-brand-muted)]">
                        {item.text}
                      </span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          <div>
            <p className="flex items-center gap-2 border-t border-[rgba(255,255,255,0.18)] pt-6 text-[12px] text-[var(--on-brand-muted)]">
              <CircleCheck className="size-4 shrink-0 text-[var(--on-brand-accent)]" />
              Service en ligne accessible 7 jours sur 7.
            </p>
          </div>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 px-5 py-4 sm:px-8 lg:justify-end lg:px-10 lg:py-5">
            <Link
              href="/"
              aria-label="DEC Fast, retour à l’accueil"
              className="inline-flex min-h-11 w-fit items-center rounded-[var(--control-radius)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none lg:hidden"
            >
              <Brand />
            </Link>
            <Link href="/" className={`${backLinkClass} hidden lg:inline-flex`}>
              <ArrowLeft className="size-4" />
              Retour à l’accueil
            </Link>
          </header>

          <main className="flex flex-1 items-center justify-center px-5 py-6 sm:px-8 sm:py-10 lg:px-10 lg:py-8">
            <div className="w-full max-w-[440px]">{children}</div>
          </main>

          <footer className="flex flex-wrap items-center justify-between gap-2 px-5 pb-5 text-[12px] text-[var(--faint)] sm:px-8 lg:px-10 lg:pb-6">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />
              DEC Fast · Diplômes et attestations
            </span>
          </footer>
        </div>
      </div>
    </div>
  )
}
