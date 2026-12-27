'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  IdentityCardIcon,
  Mail01Icon,
  ShieldCheckIcon,
  SmartPhone01Icon,
  UserIcon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'

import { PageLead, PageLoading, Panel, StatusPill, primaryButtonClass, secondaryButtonClass, textActionClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { formatDateTime, formatLongDate, initialsOf, maskPhone } from '@/lib/decfast/format'
import { currentAccount, notificationsFor, visibleRequests } from '@/lib/decfast/service'

export function CitizenProfileView() {
  const { state, session } = useApp()
  if (!state) return <PageLoading label="Chargement de votre profil" />

  const account = currentAccount(state, session)
  if (!account || account.role !== 'citizen') {
    return (
      <Panel className="p-6">
        <p className="text-[13px] text-[var(--muted)]">Profil indisponible : aucune session citoyen active.</p>
      </Panel>
    )
  }

  const requests = visibleRequests(state, session)
  const notifications = notificationsFor(state, account.id)

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow="Compte citoyen"
        title="Mon profil"
        description="Ces informations sont déclaratives et stockées uniquement dans ce navigateur."
      >
        <Link href="/citoyen/demandes/nouvelle" className={primaryButtonClass}>
          Nouvelle demande
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
        </Link>
      </PageLead>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <Panel className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span
              aria-hidden
              className="grid size-16 shrink-0 place-items-center rounded-[var(--control-radius)] bg-[var(--brand-soft)] text-[20px] font-bold text-[var(--brand-ink)]"
            >
              {initialsOf(account.firstName, account.lastName)}
            </span>
            <div className="min-w-0">
              <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.02em]">
                {account.firstName} {account.lastName}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <StatusPill tone="accent">Citoyen</StatusPill>
                <StatusPill tone="success">Compte actif</StatusPill>
              </div>
              <p className="mt-2 text-[12.5px] text-[var(--muted)]">Compte créé le {formatLongDate(new Date(account.createdAt))} · dernière connexion {formatDateTime(session?.signedInAt ?? undefined)}</p>
            </div>
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
              <dt className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                <HugeiconsIcon icon={IdentityCardIcon} className="size-4 text-[var(--brand-ink)]" />
                NPI
              </dt>
              <dd className="mt-1.5 font-mono text-[15px] font-semibold tracking-[0.06em] tabular-nums">{account.npiDemo}</dd>
              <dd className="mt-1 text-[11.5px] text-[var(--muted)]">13 chiffres</dd>
            </div>
            <div className="rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
              <dt className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                <HugeiconsIcon icon={Mail01Icon} className="size-4 text-[var(--brand-ink)]" />
                Adresse e-mail
              </dt>
              <dd className="mt-1.5 text-[13.5px] font-medium break-all">{account.email}</dd>
                          </div>
            <div className="rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
              <dt className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                <HugeiconsIcon icon={SmartPhone01Icon} className="size-4 text-[var(--brand-ink)]" />
                Téléphone masqué
              </dt>
              <dd className="mt-1.5 text-[13.5px] font-medium tabular-nums">{maskPhone(account.phoneMasked)}</dd>
              <dd className="mt-1 text-[11.5px] text-[var(--muted)]">Affiché de façon masquée</dd>
            </div>
            <div className="rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
              <dt className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                <HugeiconsIcon icon={UserIcon} className="size-4 text-[var(--brand-ink)]" />
                Année de naissance
              </dt>
              <dd className="mt-1.5 text-[13.5px] font-medium tabular-nums">{account.birthYearDemo}</dd>
              <dd className="mt-1 text-[11.5px] text-[var(--muted)]">Donnée déclarative</dd>
            </div>
          </dl>

          <div className="mt-5">
            <Link href="/citoyen/demandes" className={`${secondaryButtonClass} dec-btn-sm`}>
              Voir mes {requests.length} demande{requests.length > 1 ? 's' : ''}
            </Link>
          </div>
        </Panel>

        <div className="flex min-w-0 flex-col gap-5">
          <Panel className="p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Activité du compte</h2>
            <dl className="mt-4 flex flex-col gap-3 text-[13px]">
              <div className="flex items-center justify-between gap-3 rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3">
                <dt className="text-[var(--muted)]">Demandes déposées</dt>
                <dd className="text-[16px] font-semibold tabular-nums">{requests.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3">
                <dt className="text-[var(--muted)]">Notifications reçues</dt>
                <dd className="text-[16px] font-semibold tabular-nums">{notifications.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--soft)] px-4 py-3">
                <dt className="text-[var(--muted)]">Notifications non lues</dt>
                <dd className="text-[16px] font-semibold tabular-nums">{notifications.filter((item) => !item.readAt).length}</dd>
              </div>
            </dl>
            <Link href="/citoyen/notifications" className={`${textActionClass} mt-2`}>
              Ouvrir le centre de notifications
            </Link>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
              <HugeiconsIcon icon={ShieldCheckIcon} className="size-4 text-[var(--brand-ink)]" />
              Comment fonctionne votre compte
            </h2>
            <ul className="mt-3 flex flex-col gap-2.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
              <li className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-[var(--control-radius)] bg-[var(--brand)]" />
                <span>L’accès se fait avec votre NPI et un code OTP à usage unique.</span>
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-[var(--control-radius)] bg-[var(--brand)]" />
                <span>Le code OTP est valable une seule fois et pour une durée limitée.</span>
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-[var(--control-radius)] bg-[var(--brand)]" />
                <span>Les données et les PDF restent disponibles dans votre espace citoyen.</span>
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  )
}
