'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  IdentityCardIcon,
  InformationCircleIcon,
  Mail01Icon,
  ShieldCheckIcon,
  SmartPhone01Icon,
  UserIcon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'

import { PageLead, PageLoading, Panel, StatusPill, linkClass, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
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
        eyebrow="Compte citoyen de démonstration"
        title="Mon profil"
        description="Ces informations sont entièrement fictives et stockées uniquement dans ce navigateur. Elles ne proviennent d’aucun registre d’identité réel."
      >
        <Link href="/citoyen/demandes/nouvelle" className={`${primaryButtonClass} h-11 px-5`}>
          Nouvelle demande
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
        </Link>
      </PageLead>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <Panel className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span
              aria-hidden
              className="grid size-16 shrink-0 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[20px] font-bold text-[var(--brand-ink)]"
            >
              {initialsOf(account.firstName, account.lastName)}
            </span>
            <div className="min-w-0">
              <h2 className="text-[22px] leading-tight font-semibold tracking-[-0.02em]">
                {account.firstName} {account.lastName}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <StatusPill tone="accent">Citoyen · compte fictif</StatusPill>
                <StatusPill tone="success">Compte actif</StatusPill>
              </div>
              <p className="mt-2 text-[12.5px] text-[var(--muted)]">Compte créé le {formatLongDate(new Date(account.createdAt))} · dernière connexion {formatDateTime(session?.signedInAt ?? undefined)}</p>
            </div>
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
              <dt className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                <HugeiconsIcon icon={IdentityCardIcon} className="size-4 text-[var(--brand-ink)]" />
                NPI fictif
              </dt>
              <dd className="mt-1.5 font-mono text-[15px] font-semibold tracking-[0.06em] tabular-nums">{account.npiDemo}</dd>
              <dd className="mt-1 text-[11.5px] text-[var(--muted)]">13 chiffres · ne correspond à aucune personne réelle</dd>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
              <dt className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                <HugeiconsIcon icon={Mail01Icon} className="size-4 text-[var(--brand-ink)]" />
                Adresse e-mail fictive
              </dt>
              <dd className="mt-1.5 text-[13.5px] font-medium break-all">{account.email}</dd>
              <dd className="mt-1 text-[11.5px] text-[var(--muted)]">Aucun e-mail réel n’est envoyé</dd>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
              <dt className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                <HugeiconsIcon icon={SmartPhone01Icon} className="size-4 text-[var(--brand-ink)]" />
                Téléphone masqué
              </dt>
              <dd className="mt-1.5 text-[13.5px] font-medium tabular-nums">{maskPhone(account.phoneMasked)}</dd>
              <dd className="mt-1 text-[11.5px] text-[var(--muted)]">Numéro masqué par principe, aucun SMS réel</dd>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3.5">
              <dt className="flex items-center gap-2 text-[11.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                <HugeiconsIcon icon={UserIcon} className="size-4 text-[var(--brand-ink)]" />
                Année de naissance fictive
              </dt>
              <dd className="mt-1.5 text-[13.5px] font-medium tabular-nums">{account.birthYearDemo}</dd>
              <dd className="mt-1 text-[11.5px] text-[var(--muted)]">Donnée de démonstration sans valeur d’état civil</dd>
            </div>
          </dl>

          <div className="mt-5">
            <Link href="/citoyen/demandes" className={`${secondaryButtonClass} h-9 px-4 text-[13px]`}>
              Voir mes {requests.length} demande{requests.length > 1 ? 's' : ''}
            </Link>
          </div>
        </Panel>

        <div className="flex min-w-0 flex-col gap-5">
          <Panel className="p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Activité du compte</h2>
            <dl className="mt-4 flex flex-col gap-3 text-[13px]">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3">
                <dt className="text-[var(--muted)]">Demandes déposées</dt>
                <dd className="text-[16px] font-semibold tabular-nums">{requests.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3">
                <dt className="text-[var(--muted)]">Notifications reçues</dt>
                <dd className="text-[16px] font-semibold tabular-nums">{notifications.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-3">
                <dt className="text-[var(--muted)]">Notifications non lues</dt>
                <dd className="text-[16px] font-semibold tabular-nums">{notifications.filter((item) => !item.readAt).length}</dd>
              </div>
            </dl>
            <Link href="/citoyen/notifications" className={`${linkClass} mt-3 inline-block text-[12.5px]`}>
              Ouvrir le centre de notifications
            </Link>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em]">
              <HugeiconsIcon icon={ShieldCheckIcon} className="size-4 text-[var(--brand-ink)]" />
              Comment fonctionne cette démonstration
            </h2>
            <ul className="mt-3 flex flex-col gap-2.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
              <li className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                <span>Votre identité n’est jamais vérifiée auprès d’un registre réel : seul un NPI fictif préenregistré ouvre l’espace.</span>
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                <span>Le code OTP de test est affiché à l’écran. Aucun SMS n’est envoyé et aucun téléphone n’est demandé.</span>
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                <span>Les données et PDF de démonstration sont conservés uniquement dans le stockage local de ce navigateur.</span>
              </li>
            </ul>
            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-3.5 py-3 text-[12px] leading-relaxed text-[var(--muted)]">
              <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-4 shrink-0 text-[var(--brand-ink)]" />
              Pour réinitialiser toutes les données de démonstration, un administrateur peut utiliser l’option prévue dans
              Paramètres du back-office.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  )
}
