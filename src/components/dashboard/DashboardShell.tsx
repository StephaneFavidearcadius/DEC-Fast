'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  Home01Icon,
  Logout01Icon,
  Menu01Icon,
  Moon02Icon,
  Sun03Icon,
  UserIcon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from '@/components/liquid-glass/glass-dropdown-menu'
import { toast } from '@/components/liquid-glass/glass-toast'
import { Brand } from '@/components/layout/theme-options'
import { PageLoading } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { initialsOf } from '@/lib/decfast/format'
import { permissionsFor, ROLE_LABELS } from '@/lib/decfast/permissions'
import { notificationsFor } from '@/lib/decfast/service'
import type { Account } from '@/lib/decfast/types'

import { matchNavItem, navFor, type NavBadge, type NavItem } from './nav'
import { AvatarBubble, NotificationsBell } from './NotificationsBell'

function ThemeSwitch({ theme, onToggle }: { theme: 'light' | 'dark'; onToggle: () => void }) {
  const base = 'grid size-8 place-items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none'
  const active = 'bg-[var(--surface)] text-[var(--ink)] shadow-[0_1px_2px_rgba(11,15,25,0.08)]'
  const idle = 'text-[var(--muted)] hover:text-[var(--ink)]'
  return (
    <div className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--soft)] p-1" role="group" aria-label="Thème de l’interface">
      <button
        type="button"
        onClick={() => {
          if (theme !== 'light') onToggle()
        }}
        aria-pressed={theme === 'light'}
        aria-label="Thème clair"
        title="Thème clair"
        className={`${base} ${theme === 'light' ? active : idle}`}
      >
        <HugeiconsIcon icon={Sun03Icon} className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => {
          if (theme !== 'dark') onToggle()
        }}
        aria-pressed={theme === 'dark'}
        aria-label="Thème sombre"
        title="Thème sombre"
        className={`${base} ${theme === 'dark' ? active : idle}`}
      >
        <HugeiconsIcon icon={Moon02Icon} className="size-4" />
      </button>
    </div>
  )
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--sidebar)]'

const COLLAPSE_KEY = 'decfast-sidebar'

type SidebarBodyProps = {
  area: 'citizen' | 'staff'
  items: readonly NavItem[]
  collapsed: boolean
  pathname: string
  activeHref?: string
  badges: Record<NavBadge, number>
  account: Account
  onNavigate?: () => void
  onToggleCollapsed?: () => void
  onCloseMobile?: () => void
  onSignOut: () => void
  showClose?: boolean
}

function SidebarBody({
  area,
  items,
  collapsed,
  pathname,
  activeHref,
  badges,
  account,
  onNavigate,
  onToggleCollapsed,
  onCloseMobile,
  onSignOut,
  showClose = false,
}: SidebarBodyProps) {
  const fullName = `${account.firstName} ${account.lastName}`
  const profileHref = area === 'citizen' ? '/citoyen/profil' : undefined
  const profileActive = pathname === '/citoyen/profil'

  const identity = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--soft-strong)] text-[11px] font-bold text-[var(--ink)]">
        {initialsOf(account.firstName, account.lastName)}
      </span>
      {!collapsed ? (
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold">{fullName}</span>
          <span className="block truncate text-[11.5px] text-[var(--muted)]">
            {account.role === 'citizen' ? 'Citoyen · compte fictif' : `${ROLE_LABELS[account.role]} · démonstration`}
          </span>
        </span>
      ) : null}
    </>
  )

  return (
    <>
      <div className={`flex items-center px-1 ${collapsed ? 'flex-col gap-3' : 'justify-between gap-2'}`}>
        <Link
          href={area === 'citizen' ? '/citoyen' : '/admin'}
          onClick={onNavigate}
          aria-label="DEC Fast, accueil de l’espace"
          className={`min-w-0 rounded-xl ${FOCUS_RING}`}
        >
          <Brand compact={collapsed} />
        </Link>
        {showClose ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fermer la navigation"
            className={`grid size-8 shrink-0 place-items-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--soft-strong)] hover:text-[var(--ink)] ${FOCUS_RING}`}
          >
            <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? 'Déployer la barre latérale' : 'Réduire la barre latérale'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Déployer la barre latérale' : 'Réduire la barre latérale'}
            className={`grid size-8 shrink-0 place-items-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--soft-strong)] hover:text-[var(--ink)] ${FOCUS_RING}`}
          >
            <HugeiconsIcon icon={collapsed ? ArrowRight01Icon : ArrowLeft01Icon} className="size-4" />
          </button>
        )}
      </div>

      {!collapsed ? (
        <p className="mt-5 px-3 text-[10.5px] font-semibold tracking-[0.14em] text-[var(--faint)] uppercase">
          {area === 'citizen' ? 'Espace citoyen' : 'Back-office'}
        </p>
      ) : null}

      <nav aria-label="Navigation principale" className={`${collapsed ? 'mt-6' : 'mt-2'} flex flex-1 flex-col gap-1`}>
        {items.map((item) => {
          const active = activeHref === item.href
          const count = item.badge ? badges[item.badge] : undefined
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              title={collapsed ? item.label : undefined}
              className={`relative flex h-10 items-center rounded-xl text-[14px] font-medium transition-colors ${FOCUS_RING} ${
                collapsed ? 'justify-center px-0' : 'gap-3 px-3'
              } ${
                active
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]'
                  : 'text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)]'
              }`}
            >
              {active && !collapsed ? (
                <span aria-hidden className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-[var(--brand)]" />
              ) : null}
              <span className="relative">
                <HugeiconsIcon icon={item.icon} className={`size-[18px] shrink-0 ${active ? 'text-[var(--brand)]' : ''}`} />
                {collapsed && count !== undefined && count > 0 ? (
                  <span aria-hidden className="absolute -top-1 -right-1 size-2 rounded-full bg-[var(--brand)] ring-2 ring-[var(--sidebar)]" />
                ) : null}
              </span>
              {!collapsed && <span className="truncate">{item.label}</span>}
              {!collapsed && count !== undefined && count > 0 ? (
                <span
                  className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                    active ? 'bg-[var(--surface)] text-[var(--brand-ink)]' : 'bg-[var(--soft-strong)] text-[var(--muted)]'
                  }`}
                >
                  {count}
                </span>
              ) : null}
            </Link>
          )
        })}
      </nav>

      {!collapsed ? (
        <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4">
          <p className="flex items-center gap-2 text-[12.5px] font-semibold text-[var(--ink)]">
            <span aria-hidden className="size-1.5 rounded-full bg-[var(--brand)]" />
            Démonstration locale
          </p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--muted)]">
            {area === 'citizen'
              ? 'Données fictives enregistrées uniquement dans ce navigateur. Aucun SMS, paiement ou document officiel.'
              : 'Toutes les demandes, pièces et décisions sont fictives. Chaque action est tracée dans le journal d’audit.'}
          </p>
        </div>
      ) : null}

      <div className="mt-4 flex flex-col gap-1 border-t border-[var(--line)] pt-3">
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="Retour au site public"
          title={collapsed ? 'Retour au site public' : undefined}
          className={`flex h-9 items-center rounded-xl text-[13px] font-medium text-[var(--muted)] transition-colors hover:bg-[var(--soft)] hover:text-[var(--ink)] ${FOCUS_RING} ${
            collapsed ? 'justify-center px-0' : 'gap-3 px-3'
          }`}
        >
          <HugeiconsIcon icon={Home01Icon} className="size-[17px] shrink-0" />
          {!collapsed ? <span>Retour au site public</span> : null}
        </Link>

        <div className={`flex items-center rounded-2xl py-1.5 ${collapsed ? 'flex-col gap-2 px-0' : 'gap-2 px-1.5'}`}>
          {profileHref ? (
            <Link
              href={profileHref}
              onClick={onNavigate}
              aria-label={`Profil de ${fullName}`}
              aria-current={profileActive ? 'page' : undefined}
              title={collapsed ? fullName : undefined}
              className={`flex min-w-0 flex-1 items-center rounded-xl py-1 transition-colors ${FOCUS_RING} ${
                collapsed ? 'justify-center' : 'gap-3'
              } ${profileActive ? 'bg-[var(--soft-strong)]' : 'hover:bg-[var(--soft)]'}`}
            >
              {identity}
            </Link>
          ) : (
            <div className={`flex min-w-0 flex-1 items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>{identity}</div>
          )}
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Se déconnecter"
            title="Se déconnecter"
            className={`grid size-8 shrink-0 place-items-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--soft-strong)] hover:text-[var(--ink)] ${FOCUS_RING}`}
          >
            <HugeiconsIcon icon={Logout01Icon} className="size-4" />
          </button>
        </div>
      </div>
    </>
  )
}

export function DashboardShell({ area, children }: { area: 'citizen' | 'staff'; children: ReactNode }) {
  const pathname = usePathname() ?? (area === 'citizen' ? '/citoyen' : '/admin')
  const router = useRouter()
  const { state, session, ready, signOut, theme, toggleTheme } = useApp()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === '1')
    } catch {
      setCollapsed(false)
    }
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen])

  const toggleCollapsed = useCallback(() => {
    setCollapsed((current) => {
      const next = !current
      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0')
      } catch {
        // Le repli reste appliqué pour la session.
      }
      return next
    })
  }, [])

  const closeMobile = useCallback(() => setMobileOpen(false), [])

  const account = state && session ? state.accounts.find((item) => item.id === session.userId) : undefined
  const signedIn = Boolean(state && session && account && account.isActive && session.role === account.role)
  const allowed =
    signedIn && account
      ? area === 'citizen'
        ? account.role === 'citizen'
        : account.role === 'agent' || account.role === 'admin'
      : false

  useEffect(() => {
    if (!ready || !state) return
    if (!signedIn) {
      router.replace(area === 'citizen' ? '/connexion' : '/connexion/agent')
      return
    }
    if (account && area === 'citizen' && account.role !== 'citizen') {
      router.replace('/admin')
      return
    }
    if (account && area === 'staff' && account.role === 'citizen') {
      router.replace('/citoyen')
    }
  }, [ready, state, signedIn, account, area, router])

  const items = useMemo(() => {
    if (!account) return []
    return navFor(area, account.role, permissionsFor(account.role))
  }, [account, area])

  const matched = matchNavItem(pathname, items)
  const pageTitle = matched?.label ?? (area === 'citizen' ? 'Espace citoyen' : 'Administration')
  const pageDescription = matched?.description ?? ''

  const badges = useMemo<Record<NavBadge, number>>(() => {
    if (!state || !account) return { citizenRequests: 0, unread: 0, openRequests: 0 }
    return {
      citizenRequests: state.requests.filter((request) => request.citizenId === account.id).length,
      unread: notificationsFor(state, account.id).filter((notification) => !notification.readAt).length,
      openRequests: state.requests.filter((request) => request.status !== 'completed' && request.status !== 'rejected').length,
    }
  }, [state, account])

  const handleSignOut = useCallback(async () => {
    await signOut()
    setMobileOpen(false)
    toast('Déconnexion', { description: 'Votre session de démonstration est fermée.' })
    router.replace(area === 'citizen' ? '/connexion' : '/connexion/agent')
  }, [signOut, router, area])

  if (!ready || !state || !allowed || !account) {
    return (
      <div className="grid min-h-screen place-items-center bg-[var(--canvas)] text-[var(--ink)]">
        <PageLoading label={ready ? 'Redirection vers la connexion' : 'Chargement de votre espace'} />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-[var(--canvas)] text-[var(--ink)]">
      <a
        href="#contenu-espace"
        className="sr-only z-50 rounded-full bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>

      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[var(--line)] bg-[var(--sidebar)] py-5 text-[var(--ink)] transition-[width,padding] duration-200 ease-out lg:flex ${
          collapsed ? 'w-[76px] px-3' : 'w-[268px] px-4'
        }`}
      >
        <SidebarBody
          area={area}
          items={items}
          collapsed={collapsed}
          pathname={pathname}
          activeHref={matched?.href}
          badges={badges}
          account={account}
          onToggleCollapsed={toggleCollapsed}
          onSignOut={() => void handleSignOut()}
        />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            aria-label="Fermer la navigation"
            onClick={closeMobile}
            className="absolute inset-0 cursor-default bg-black/45 dark:bg-black/70"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-[var(--line)] bg-[var(--sidebar)] p-4 py-5 text-[var(--ink)] shadow-2xl">
            <SidebarBody
              area={area}
              items={items}
              collapsed={false}
              pathname={pathname}
              activeHref={matched?.href}
              badges={badges}
              account={account}
              onNavigate={closeMobile}
              onCloseMobile={closeMobile}
              onSignOut={() => void handleSignOut()}
              showClose
            />
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--header)]">
          <div className="flex min-h-[64px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Ouvrir la navigation"
                aria-expanded={mobileOpen}
                className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--line)] text-[var(--ink)] transition-colors hover:bg-[var(--soft-strong)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none lg:hidden"
              >
                <HugeiconsIcon icon={Menu01Icon} className="size-5" />
              </button>
              <div className="min-w-0">
                <p className="hidden text-[10.5px] font-semibold tracking-[0.14em] text-[var(--muted)] uppercase sm:block">
                  {area === 'citizen' ? 'Espace citoyen · Démonstration' : 'Back-office · Démonstration'}
                </p>
                <h1 className="truncate text-[18px] leading-tight font-semibold tracking-[-0.02em] sm:mt-0.5 sm:text-[19px]">
                  {pageTitle}
                </h1>
                {pageDescription ? <p className="mt-0.5 hidden truncate text-[12px] text-[var(--muted)] xl:block">{pageDescription}</p> : null}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
                title={theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
                className="grid size-10 place-items-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] transition-colors hover:bg-[var(--soft-strong)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none sm:hidden"
              >
                <HugeiconsIcon icon={theme === 'dark' ? Sun03Icon : Moon02Icon} className="size-[18px]" />
              </button>
              <div className="hidden sm:block">
                <ThemeSwitch theme={theme} onToggle={toggleTheme} />
              </div>
              <NotificationsBell />
              <GlassDropdownMenu>
                <GlassDropdownMenuTrigger aria-label={`Menu du compte de ${account.firstName} ${account.lastName}`} className="!h-10 !gap-2 !px-1.5 sm:!pr-3">
                  <AvatarBubble firstName={account.firstName} lastName={account.lastName} className="!size-7 !border-0 !bg-transparent !text-[11px]" />
                  <span className="hidden max-w-[130px] truncate text-[13px] font-semibold sm:inline">{account.firstName}</span>
                </GlassDropdownMenuTrigger>
                <GlassDropdownMenuContent align="end" sideOffset={10} className="w-64">
                  <div className="px-3.5 py-2.5">
                    <p className="truncate text-[13.5px] font-semibold text-[var(--ink)]">
                      {account.firstName} {account.lastName}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-[var(--muted)]">
                      {account.role === 'citizen' ? `NPI fictif ${account.npiDemo}` : account.email}
                    </p>
                    <p className="mt-1 inline-flex rounded-full bg-[var(--brand-soft)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--brand-ink)]">
                      {ROLE_LABELS[account.role]}
                    </p>
                  </div>
                  <GlassDropdownMenuSeparator />
                  {area === 'citizen' ? (
                    <GlassDropdownMenuItem onClick={() => router.push('/citoyen/profil')}>
                      <HugeiconsIcon icon={UserIcon} />
                      Mon profil
                    </GlassDropdownMenuItem>
                  ) : null}
                  <GlassDropdownMenuItem onClick={() => router.push('/')}>
                    <HugeiconsIcon icon={Home01Icon} />
                    Retour au site public
                  </GlassDropdownMenuItem>
                  <GlassDropdownMenuSeparator />
                  <GlassDropdownMenuItem destructive onClick={() => void handleSignOut()}>
                    <HugeiconsIcon icon={Logout01Icon} />
                    Se déconnecter
                  </GlassDropdownMenuItem>
                </GlassDropdownMenuContent>
              </GlassDropdownMenu>
            </div>
          </div>
        </header>

        <main id="contenu-espace" className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <div className="mx-auto w-full max-w-[1240px]">{children}</div>
        </main>

        <footer className="border-t border-[var(--line)] px-4 py-4 text-[12px] text-[var(--faint)] sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-2">
            <span>DEC Fast · {area === 'citizen' ? 'Espace citoyen' : 'Back-office'} de démonstration</span>
            <span>Données fictives stockées dans ce navigateur</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
