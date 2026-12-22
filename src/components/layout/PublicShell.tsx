'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Menu01Icon } from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'

import { GlassTabs } from '@/components/liquid-glass'
import { useApp } from '@/components/providers/AppProvider'

import { Brand, THEME_OPTIONS } from './theme-options'
import { primaryButtonClass, secondaryButtonClass } from './ui'

const PUBLIC_NAV = [
  { href: '/', label: 'Accueil' },
  { href: '/documents', label: 'Documents' },
  { href: '/verification-document', label: 'Vérifier un document' },
]

export function PublicShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/'
  const { theme, setTheme, session, state } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  const account = state && session ? state.accounts.find((item) => item.id === session.userId) : undefined
  const spaceHref = session ? (session.role === 'citizen' ? '/citoyen' : '/admin') : '/connexion'
  const spaceLabel = session
    ? session.role === 'citizen'
      ? 'Mon espace citoyen'
      : 'Administration'
    : 'Espace citoyen'

  return (
    <div className="flex min-h-screen flex-col bg-[var(--canvas)] text-[var(--ink)]">
      <a
        href="#contenu"
        className="sr-only z-50 rounded-full bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--header)]">
        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="DEC Fast, accueil"
            className="rounded-xl focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--header)] focus-visible:outline-none"
          >
            <Brand />
          </Link>

          <nav aria-label="Navigation du site" className="hidden items-center gap-1 lg:flex">
            {PUBLIC_NAV.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-full px-4 py-2 text-[13.5px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none ${
                    active ? 'bg-[var(--soft-strong)] text-[var(--ink)]' : 'text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <GlassTabs
                aria-label="Thème de l’interface"
                size="md"
                value={theme}
                onValueChange={setTheme}
                options={THEME_OPTIONS}
                className="dec-tabs"
              />
            </div>
            {session && session.role !== 'citizen' ? (
              <Link href="/admin" className={`${primaryButtonClass} hidden sm:inline-flex`}>
                {spaceLabel}
              </Link>
            ) : session ? (
              <Link href="/citoyen" className={`${primaryButtonClass} hidden sm:inline-flex`}>
                {spaceLabel}
              </Link>
            ) : (
              <>
                <Link href="/connexion/agent" className={`${secondaryButtonClass} hidden md:inline-flex`}>
                  Espace agent
                </Link>
                <Link href="/connexion" className={`${primaryButtonClass} hidden sm:inline-flex`}>
                  Espace citoyen
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="menu-public-mobile"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="grid size-10 place-items-center rounded-xl border border-[var(--line)] text-[var(--ink)] transition-colors hover:bg-[var(--soft-strong)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none lg:hidden"
            >
              <HugeiconsIcon icon={menuOpen ? Cancel01Icon : Menu01Icon} className="size-5" />
            </button>
          </div>
        </div>

        {menuOpen ? (
          <div id="menu-public-mobile" className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-4 lg:hidden">
            <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
              {PUBLIC_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-xl px-3 py-2.5 text-[14px] font-semibold text-[var(--ink)] hover:bg-[var(--soft)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-[var(--line)] pt-4">
              <Link href={spaceHref} className={primaryButtonClass}>
                {spaceLabel}
              </Link>
              {!session ? (
                <Link href="/connexion/agent" className={secondaryButtonClass}>
                  Espace agent
                </Link>
              ) : account ? (
                <p className="px-2 text-center text-[12px] text-[var(--muted)]">
                  Connecté en tant que {account.firstName} {account.lastName}
                </p>
              ) : null}
              <div className="mt-2 flex justify-center sm:hidden">
                <GlassTabs
                  aria-label="Thème de l’interface"
                  size="md"
                  value={theme}
                  onValueChange={setTheme}
                  options={THEME_OPTIONS}
                  className="dec-tabs"
                />
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <main id="contenu" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto grid w-full max-w-[1240px] gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
          <div className="min-w-0 max-w-md">
            <Brand />
            <p className="mt-3 text-[13px] leading-relaxed text-[var(--muted)]">
              Plateforme de démonstration pour demander et suivre ses diplômes et attestations scolaires. Toutes les
              données, pièces et documents sont fictifs.
            </p>
            <p className="mt-3 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-3.5 py-2.5 text-[12px] leading-relaxed text-[var(--muted)]">
              Projet indépendant de démonstration, sans lien avec la DEC, l’ANIP ou l’État béninois. Aucun SMS réel,
              aucun paiement et aucun document officiel.
            </p>
          </div>
          <div>
            <h2 className="text-[12px] font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">Découvrir</h2>
            <ul className="mt-3 flex flex-col gap-2 text-[13.5px]">
              <li><Link href="/" className="text-[var(--ink)] hover:text-[var(--brand-ink)]">Accueil</Link></li>
              <li><Link href="/documents" className="text-[var(--ink)] hover:text-[var(--brand-ink)]">Catalogue des documents</Link></li>
              <li><Link href="/verification-document" className="text-[var(--ink)] hover:text-[var(--brand-ink)]">Vérifier un document</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-[12px] font-semibold tracking-[0.14em] text-[var(--muted)] uppercase">Espaces</h2>
            <ul className="mt-3 flex flex-col gap-2 text-[13.5px]">
              <li><Link href="/connexion" className="text-[var(--ink)] hover:text-[var(--brand-ink)]">Espace citoyen</Link></li>
              <li><Link href="/connexion/agent" className="text-[var(--ink)] hover:text-[var(--brand-ink)]">Espace agent</Link></li>
              <li><Link href="/admin" className="text-[var(--ink)] hover:text-[var(--brand-ink)]">Back-office</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[var(--line)]">
          <div className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-[12px] text-[var(--faint)] sm:px-6 lg:px-8">
            <span>DEC Fast · Démonstration · Données fictives</span>
            <span>Interface Urbanist · Kit Liquid Glass en rendu plat</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
