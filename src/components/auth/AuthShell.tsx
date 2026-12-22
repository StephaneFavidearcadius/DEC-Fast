'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  FileValidationIcon,
  IdentityCardIcon,
  ShieldCheckIcon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { GlassTabs } from '@/components/liquid-glass'
import { Brand, THEME_OPTIONS } from '@/components/layout/theme-options'
import { useApp } from '@/components/providers/AppProvider'

const HIGHLIGHTS = [
  {
    icon: IdentityCardIcon,
    title: 'Identification fictive par NPI et OTP de test',
    text: 'Aucun numéro de téléphone n’est demandé, aucun SMS réel n’est envoyé : le code de test s’affiche à l’écran.',
  },
  {
    icon: FileValidationIcon,
    title: 'Suivi transparent de chaque demande',
    text: 'Dépôt des pièces, vérification par un agent, complément éventuel, acceptation, préparation puis mise à disposition.',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Document de démonstration vérifiable',
    text: 'Chaque PDF porte la mention « sans valeur officielle » et un QR code vers une page de vérification sans données personnelles.',
  },
]

const STATS = [
  { value: '4', label: 'types de documents fictifs' },
  { value: '8', label: 'demandes de démonstration' },
  { value: '0', label: 'donnée réelle traitée' },
]

export function AuthShell({ children, mode = 'citizen' }: { children: ReactNode; mode?: 'citizen' | 'staff' }) {
  const { theme, setTheme } = useApp()

  return (
    <div className="flex min-h-screen bg-[var(--canvas)] text-[var(--ink)] lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="hidden min-h-screen flex-col justify-between border-r border-[var(--line)] bg-[var(--surface)] p-10 lg:flex xl:p-14">
        <Link
          href="/"
          aria-label="DEC Fast, retour à l’accueil"
          className="w-fit rounded-xl focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none"
        >
          <Brand />
        </Link>

        <div className="max-w-[480px] py-10">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
            <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
            {mode === 'staff' ? 'Espace agent et administration' : 'Espace citoyen de démonstration'}
          </p>
          <p className="mt-4 text-[40px] leading-[1.02] font-semibold tracking-[-0.04em] xl:text-[52px]">
            {mode === 'staff'
              ? 'Traitez les demandes, de la vérification à la délivrance.'
              : 'Vos diplômes et attestations, suivis étape par étape.'}
          </p>
          <p className="mt-5 max-w-[420px] text-[15px] leading-relaxed text-[var(--muted)]">
            DEC Fast est une démonstration locale et fictive : tout se passe dans votre navigateur, sans service public,
            sans paiement et sans document officiel.
          </p>

          <ul className="mt-9 flex flex-col gap-5">
            {HIGHLIGHTS.map((item) => (
              <li key={item.title} className="flex items-start gap-3.5">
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

        <div>
          <dl className="grid grid-cols-3 gap-4 border-t border-[var(--line)] pt-6">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="text-[24px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{stat.value}</dd>
                <p className="mt-1.5 text-[12px] leading-snug text-[var(--muted)]">{stat.label}</p>
              </div>
            ))}
          </dl>
          <p className="mt-6 flex items-center gap-2 text-[12px] text-[var(--faint)]">
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4 shrink-0 text-[var(--brand-ink)]" />
            Environnement de démonstration : aucune donnée réelle n’est traitée.
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="flex items-center justify-between gap-3 px-5 py-4 sm:px-8 lg:justify-end">
          <Link
            href="/"
            aria-label="DEC Fast, retour à l’accueil"
            className="w-fit rounded-xl focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--canvas)] focus-visible:outline-none lg:hidden"
          >
            <Brand />
          </Link>
          <Link
            href="/"
            className="hidden items-center gap-2 rounded-full px-3 py-2 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:bg-[var(--soft-strong)] hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none lg:inline-flex"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" />
            Retour à l’accueil
          </Link>
          <GlassTabs
            aria-label="Thème de l’interface"
            size="lg"
            value={theme}
            onValueChange={setTheme}
            options={THEME_OPTIONS}
            className="dec-tabs"
          />
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-6 sm:px-8 sm:py-10">
          <div className="w-full max-w-[460px]">{children}</div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 px-5 pb-5 text-[12px] text-[var(--faint)] sm:px-8">
          <span className="inline-flex items-center gap-1.5">
            <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
            DEC Fast · Espace de démonstration
          </span>
          <span>Données fictives · Urbanist et kit Liquid Glass en rendu plat</span>
        </footer>
      </div>
    </div>
  )
}
