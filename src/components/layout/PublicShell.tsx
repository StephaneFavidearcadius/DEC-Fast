'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Menu01Icon } from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'

import { Button, Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@/components/controls'
import { useApp } from '@/components/providers/AppProvider'

import { Brand } from './theme-options'
import { primaryButtonClass } from './ui'

const PUBLIC_NAV = [
  { href: '/', label: 'Accueil' },
  { href: '/documents', label: 'Documents' },
  { href: '/verification-document', label: 'Vérifier un document' },
]

const FOOTER_LINK_CLASS =
  'inline-flex min-h-11 min-w-11 items-center rounded-[6px] text-[13px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none'

const FOOTER_COLUMNS = [
  {
    title: 'Découvrir',
    links: [
      { href: '/', label: 'Accueil' },
      { href: '/documents', label: 'Catalogue des documents' },
      { href: '/verification-document', label: 'Vérifier un document' },
    ],
  },
  {
    title: 'Espaces',
    links: [
      { href: '/connexion', label: 'Espace citoyen' },
      { href: '/connexion/agent', label: 'Espace agent' },
      { href: '/admin', label: 'Back-office' },
    ],
  },
  {
    title: 'Ressources',
    links: [
      { href: '/#parcours', label: 'Le parcours' },
      { href: '/#catalogue', label: 'Documents disponibles' },
      { href: '/#verification', label: 'Vérification publique' },
    ],
  },
]

export function PublicShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/'
  const { session, state } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [pathname])

  const overlay = pathname === '/' && !scrolled && !menuOpen
  const account = state && session ? state.accounts.find((item) => item.id === session.userId) : undefined
  const spaceHref = session ? (session.role === 'citizen' ? '/citoyen' : '/admin') : '/connexion'
  const spaceLabel = session
    ? session.role === 'citizen'
      ? 'Mon espace citoyen'
      : 'Administration'
    : 'Espace citoyen'

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface)] text-[var(--ink)]">
      <a
        href="#contenu"
        className="sr-only z-50 rounded-[var(--control-radius)] bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:inline-flex focus:min-h-11 focus:items-center focus:outline-2 focus:outline-offset-2 focus:outline-[var(--brand)]"
      >
        Aller au contenu
      </a>
      <header
        className={`dec-public-header sticky top-0 z-40 ${overlay ? 'text-[var(--on-brand)]' : 'text-[var(--ink)]'}`}
        data-overlay={overlay ? 'true' : 'false'}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="DEC Fast, accueil"
            className={`flex min-h-11 items-center rounded-[var(--control-radius)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none ${
              overlay
                ? 'focus-visible:ring-[#ffffff] focus-visible:ring-offset-[#0f1f4b]'
                : 'focus-visible:ring-[var(--brand)] focus-visible:ring-offset-[var(--surface)]'
            }`}
          >
            <Brand tone={overlay ? 'on-brand' : 'default'} />
          </Link>

          <nav aria-label="Navigation du site" className="hidden items-center gap-1 lg:flex">
            {PUBLIC_NAV.map((item) => {
              const active = isActive(item.href)
              const tone = overlay
                ? active
                  ? 'bg-[rgba(255,255,255,0.15)] text-white ring-1 ring-[rgba(255,255,255,0.45)] ring-inset focus-visible:ring-[#ffffff] focus-visible:ring-offset-[#0f1f4b]'
                  : 'text-[var(--on-brand-muted)] hover:bg-[rgba(255,255,255,0.1)] hover:text-white focus-visible:ring-[#ffffff] focus-visible:ring-offset-[#0f1f4b]'
                : active
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)] focus-visible:ring-[var(--brand)] focus-visible:ring-offset-[var(--surface)]'
                  : 'text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)] focus-visible:ring-[var(--brand)] focus-visible:ring-offset-[var(--surface)]'
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center rounded-[var(--control-radius)] px-3.5 text-[13.5px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none ${tone}`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href={spaceHref}
              className={`${overlay ? 'dec-btn dec-btn-on-brand' : primaryButtonClass} hidden sm:inline-flex`}
            >
              {spaceLabel}
            </Link>
            <Button
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="menu-public-mobile"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className={`grid size-11 place-items-center rounded-[var(--control-radius)] border transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none lg:hidden ${
                overlay
                  ? 'border-[rgba(255,255,255,0.7)] text-white hover:bg-[rgba(255,255,255,0.1)] focus-visible:ring-[#ffffff] focus-visible:ring-offset-[#0f1f4b]'
                  : 'border-[var(--control-line)] text-[var(--ink)] hover:bg-[var(--soft-strong)] focus-visible:ring-[var(--brand)] focus-visible:ring-offset-[var(--surface)]'
              }`}
            >
              <HugeiconsIcon icon={menuOpen ? Cancel01Icon : Menu01Icon} className="size-5" />
            </Button>
          </div>
        </div>

        {menuOpen ? (
          <div id="menu-public-mobile" className="border-t border-[var(--line)] bg-[var(--surface)] px-4 py-4 text-[var(--ink)] lg:hidden">
            <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
              {PUBLIC_NAV.map((item) => {
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-11 items-center rounded-[var(--control-radius)] px-3 text-[14px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none ${
                      active
                        ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                        : 'text-[var(--ink)] hover:bg-[var(--soft)]'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-[var(--line)] pt-4">
              <Link href={spaceHref} className={primaryButtonClass}>
                {spaceLabel}
              </Link>
              {session && account ? (
                <p className="px-2 text-center text-[12px] text-[var(--muted)]">
                  Connecté en tant que {account.firstName} {account.lastName}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </header>

      <main id="contenu" tabIndex={-1} className="flex-1 bg-[var(--surface)] focus:outline-none">
        {children}
      </main>

      <footer className="relative overflow-hidden border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-4 pt-12 pb-10 sm:grid-cols-3 sm:px-6 lg:grid-cols-[1.45fr_repeat(3,minmax(0,0.72fr))] lg:px-8">
          <div className="min-w-0 max-w-sm sm:col-span-3 lg:col-span-1">
            <Brand />
            <p className="mt-4 text-[13.5px] leading-relaxed text-[var(--muted)]">
              Demandez et suivez vos diplômes et attestations scolaires en ligne, du dépôt du dossier jusqu’au
              téléchargement du document.
            </p>
            <div className="mt-5 flex max-w-sm items-center gap-2 rounded-[var(--control-radius)] border border-[var(--line-strong)] bg-[var(--surface)] p-1.5 pl-3.5">
              <Link
                href="/connexion"
                className="min-w-0 flex-1 truncate rounded-[6px] text-[12.5px] text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
              >
                Accéder à votre espace citoyen
              </Link>
              <Link href="/connexion" className="dec-btn dec-btn-primary !h-11 shrink-0 !px-4">
                Commencer
              </Link>
            </div>
          </div>
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="min-w-0">
              <h2 className="text-[12.5px] leading-none font-semibold text-[var(--ink)]">{column.title}</h2>
              <ul className="mt-2 flex flex-col">
                {column.links.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={FOOTER_LINK_CLASS}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-[var(--line)]">
          <div className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 text-[12px] text-[var(--faint)] sm:px-6 lg:px-8">
            <span>© 2026 DEC Fast. Démonstration sans valeur officielle.</span>
            <Collapsible className="relative">
              <CollapsibleTrigger className="inline-flex min-h-11 cursor-pointer items-center rounded-[var(--control-radius)] px-2 font-semibold text-[var(--faint)] transition-colors hover:text-[var(--muted)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] focus-visible:outline-none">
                Accès test
              </CollapsibleTrigger>
              <CollapsiblePanel className="absolute right-0 bottom-full z-50 mb-2 w-[min(21rem,calc(100vw-2rem))] rounded-[var(--card-radius)] border border-[var(--control-line)] bg-[var(--surface)] p-4 text-[12px] leading-relaxed text-[var(--muted)] shadow-[var(--popover-shadow)]">
                <p className="font-semibold text-[var(--ink)]">Accès test</p>
                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
                  <dt>Citoyen</dt>
                  <dd className="font-medium text-[var(--ink)]">NPI 9900000000001 ou 9900000000002</dd>
                  <dt>Code OTP</dt>
                  <dd className="font-medium text-[var(--ink)]">affiché à l’écran (135790)</dd>
                  <dt>Agent</dt>
                  <dd className="font-medium break-all text-[var(--ink)]">agent@decfast.demo</dd>
                  <dt>Admin</dt>
                  <dd className="font-medium break-all text-[var(--ink)]">admin@decfast.demo</dd>
                  <dt>Mot de passe</dt>
                  <dd className="font-medium text-[var(--ink)]">DecFast2026!</dd>
                </dl>
              </CollapsiblePanel>
            </Collapsible>
          </div>
        </div>
        <div aria-hidden className="pointer-events-none select-none overflow-hidden">
          <p className="mx-auto w-full max-w-[1240px] translate-y-[20%] px-4 text-center text-[clamp(6rem,23vw,22rem)] leading-[0.78] font-semibold tracking-[-0.06em] text-[rgba(11,15,25,0.055)] sm:px-6 lg:px-8">
            DEC Fast
          </p>
        </div>
      </footer>
    </div>
  )
}
