'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  Audit01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  File01Icon,
  FileValidationIcon,
  PlusSignIcon,
  Settings02Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { useMemo } from 'react'

import { EmptyState, PageLead, PageLoading, Panel, StatCard, linkClass, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { RequestStatusPill } from '@/components/shared/request-parts'
import { timeAgo } from '@/lib/decfast/format'
import { hasPermission, ROLE_LABELS } from '@/lib/decfast/permissions'
import { statsForRequests, visibleRequests } from '@/lib/decfast/service'
import { STATUS_META, STATUS_ORDER } from '@/lib/decfast/workflow'

const STATUS_BAR_COLOR: Record<string, string> = {
  submitted: 'bg-slate-400 dark:bg-slate-500',
  under_review: 'bg-sky-500',
  additional_info_required: 'bg-amber-500',
  processing: 'bg-[var(--brand)]',
  document_preparation: 'bg-indigo-500',
  available: 'bg-emerald-500',
  completed: 'bg-emerald-600',
  rejected: 'bg-red-500',
}

export function AdminDashboardView() {
  const { state, session } = useApp()
  const requests = useMemo(() => visibleRequests(state, session), [state, session])

  if (!state || !session) return <PageLoading label="Chargement du tableau de bord" />

  const account = state.accounts.find((item) => item.id === session.userId)
  const role = account?.role ?? session.role
  const stats = statsForRequests(requests)
  const open = stats.total - stats.completed - stats.rejected
  const toTake = stats.submitted
  const waitingCitizen = stats.additional_info_required
  const readyToIssue = stats.document_preparation
  const availableOrDone = stats.available + stats.completed
  const maxCount = Math.max(1, ...STATUS_ORDER.map((status) => stats[status] ?? 0))
  const recent = requests.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6)
  const recentAudit = state.auditLogs.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow={`Back-office · ${ROLE_LABELS[role]} · ${account?.firstName ?? ''} ${account?.lastName ?? ''}`}
        title="Tableau de bord du traitement"
        description="Vue d’ensemble de la file de demandes fictives : dossiers à prendre en charge, compléments attendus, documents à rendre disponibles et activité récente."
      >
        <Link href="/admin/demandes?statut=submitted" className={`${primaryButtonClass} h-11 px-5`}>
          <HugeiconsIcon icon={File01Icon} className="size-4" />
          Traiter les demandes
        </Link>
        {hasPermission(role, 'audit.read') ? (
          <Link href="/admin/audit" className={secondaryButtonClass}>
            <HugeiconsIcon icon={Audit01Icon} className="size-4" />
            Journal d’audit
          </Link>
        ) : null}
      </PageLead>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Demandes ouvertes"
          value={String(open)}
          caption={`${stats.total} demande${stats.total > 1 ? 's' : ''} au total dans la démonstration`}
          icon={<HugeiconsIcon icon={File01Icon} className="size-4" />}
        />
        <StatCard
          label="À prendre en charge"
          value={String(toTake)}
          caption="Demandes soumises en attente de vérification"
          icon={<HugeiconsIcon icon={Clock01Icon} className="size-4" />}
        />
        <StatCard
          label="Compléments attendus"
          value={String(waitingCitizen)}
          caption="Le citoyen doit fournir une pièce ou une précision"
          icon={<HugeiconsIcon icon={AlertCircleIcon} className="size-4" />}
        />
        <StatCard
          label="Prêts à rendre disponibles"
          value={String(readyToIssue)}
          caption="Documents en préparation à émettre"
          icon={<HugeiconsIcon icon={FileValidationIcon} className="size-4" />}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <Panel className="min-w-0 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.02em]">Répartition par statut</h2>
              <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
                {availableOrDone} dossier{availableOrDone > 1 ? 's' : ''} avec document disponible ou terminé · {stats.rejected} rejeté
                {stats.rejected > 1 ? 's' : ''}
              </p>
            </div>
            <span className="rounded-full bg-[var(--soft-strong)] px-3 py-1 text-[12px] font-semibold text-[var(--muted)] tabular-nums">
              {stats.total} demandes
            </span>
          </div>
          <ul className="mt-5 flex flex-col gap-3">
            {STATUS_ORDER.map((status) => {
              const count = stats[status] ?? 0
              const meta = STATUS_META[status]
              return (
                <li key={status}>
                  <Link
                    href={`/admin/demandes?statut=${status}`}
                    className="group grid grid-cols-[minmax(92px,150px)_minmax(0,1fr)_36px] items-center gap-3 rounded-xl px-1.5 py-1 transition-colors hover:bg-[var(--soft)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                  >
                    <span className="truncate text-[12.5px] font-medium text-[var(--ink)] group-hover:text-[var(--brand-ink)]">{meta.label}</span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-[var(--soft-strong)]">
                      <span
                        className={`block h-full rounded-full ${STATUS_BAR_COLOR[status]}`}
                        style={{ width: `${Math.max(count > 0 ? 6 : 0, (count / maxCount) * 100)}%` }}
                      />
                    </span>
                    <span className="text-right text-[12.5px] font-semibold tabular-nums">{count}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 text-[12px] text-[var(--muted)]">
            Cliquez sur un statut pour ouvrir la file de demandes correspondante.
          </p>
        </Panel>

        <Panel className="min-w-0 p-5 sm:p-6">
          <h2 className="text-[18px] font-semibold tracking-[-0.02em]">Actions rapides</h2>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            <Link
              href="/admin/demandes?statut=submitted"
              className="group rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5 transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                  <HugeiconsIcon icon={File01Icon} className="size-4" />
                </span>
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="mt-2.5 block text-[13px] font-semibold">Prendre en charge</span>
              <span className="mt-0.5 block text-[11.5px] leading-snug text-[var(--muted)]">Demandes soumises en attente de vérification</span>
            </Link>
            <Link
              href="/admin/demandes?statut=additional_info_required"
              className="group rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5 transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                  <HugeiconsIcon icon={AlertCircleIcon} className="size-4" />
                </span>
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="mt-2.5 block text-[13px] font-semibold">Suivre les compléments</span>
              <span className="mt-0.5 block text-[11.5px] leading-snug text-[var(--muted)]">Dossiers en attente de réponse citoyenne</span>
            </Link>
            <Link
              href="/admin/demandes?statut=document_preparation"
              className="group rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5 transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            >
              <span className="flex items-center justify-between gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
                </span>
                <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="mt-2.5 block text-[13px] font-semibold">Rendre disponibles</span>
              <span className="mt-0.5 block text-[11.5px] leading-snug text-[var(--muted)]">Générer les documents de démonstration</span>
            </Link>
            {hasPermission(role, 'agents.manage') ? (
              <Link
                href="/admin/agents"
                className="group rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5 transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="grid size-9 place-items-center rounded-xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                    <HugeiconsIcon icon={UserGroupIcon} className="size-4" />
                  </span>
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-2.5 block text-[13px] font-semibold">Comptes agents</span>
                <span className="mt-0.5 block text-[11.5px] leading-snug text-[var(--muted)]">Créer ou désactiver un compte de démonstration</span>
              </Link>
            ) : null}
            {hasPermission(role, 'document_types.manage') ? (
              <Link
                href="/admin/types-documents"
                className="group rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5 transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="grid size-9 place-items-center rounded-xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                    <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
                  </span>
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-2.5 block text-[13px] font-semibold">Types de documents</span>
                <span className="mt-0.5 block text-[11.5px] leading-snug text-[var(--muted)]">Catalogue, champs et pièces requises</span>
              </Link>
            ) : null}
            {hasPermission(role, 'settings.manage') ? (
              <Link
                href="/admin/parametres"
                className="group rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5 transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="grid size-9 place-items-center rounded-xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                    <HugeiconsIcon icon={Settings02Icon} className="size-4" />
                  </span>
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-2.5 block text-[13px] font-semibold">Paramètres</span>
                <span className="mt-0.5 block text-[11.5px] leading-snug text-[var(--muted)]">OTP de test, fichiers et réinitialisation</span>
              </Link>
            ) : null}
          </div>
        </Panel>
      </div>

      <Panel className="min-w-0 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold tracking-[-0.02em]">Demandes récentes</h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">Les six dossiers les plus récemment mis à jour.</p>
          </div>
          <Link href="/admin/demandes" className={`${secondaryButtonClass} h-9 px-4 text-[13px]`}>
            Toute la file
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="mt-5">
            <EmptyState
              icon={<HugeiconsIcon icon={File01Icon} className="size-5" />}
              title="Aucune demande dans la file"
              description="Les demandes déposées par les citoyens de démonstration apparaîtront ici."
            />
          </div>
        ) : (
          <div className="dec-table-scroll mt-4 -mx-1">
            <table className="w-full min-w-[720px] border-separate border-spacing-y-2 text-left">
              <thead>
                <tr className="text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                  <th className="px-3 py-1">Référence</th>
                  <th className="px-3 py-1">Citoyen</th>
                  <th className="px-3 py-1">Document</th>
                  <th className="px-3 py-1">Statut</th>
                  <th className="px-3 py-1">Mise à jour</th>
                  <th className="px-3 py-1 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((request) => {
                  const citizen = state.accounts.find((item) => item.id === request.citizenId)
                  const type = state.documentTypes.find((item) => item.id === request.documentTypeId)
                  return (
                    <tr key={request.id} className="bg-[var(--soft)] text-[13px]">
                      <td className="rounded-l-2xl border-y border-l border-[var(--line)] px-3 py-3">
                        <Link href={`/admin/demandes/${request.id}`} className="font-mono text-[12.5px] font-semibold text-[var(--brand-ink)] hover:underline">
                          {request.reference}
                        </Link>
                      </td>
                      <td className="border-y border-[var(--line)] px-3 py-3 font-medium">
                        {citizen ? `${citizen.firstName} ${citizen.lastName}` : 'Citoyen supprimé'}
                      </td>
                      <td className="border-y border-[var(--line)] px-3 py-3 text-[var(--muted)]">{type?.shortName ?? 'Document'}</td>
                      <td className="border-y border-[var(--line)] px-3 py-3">
                        <RequestStatusPill status={request.status} />
                      </td>
                      <td className="border-y border-[var(--line)] px-3 py-3 text-[12px] text-[var(--muted)]">{timeAgo(request.updatedAt)}</td>
                      <td className="rounded-r-2xl border-y border-r border-[var(--line)] px-3 py-3 text-right">
                        <Link href={`/admin/demandes/${request.id}`} className={`${linkClass} text-[12.5px]`}>
                          Ouvrir
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {hasPermission(role, 'audit.read') ? (
        <Panel className="min-w-0 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.02em]">Dernières actions tracées</h2>
              <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">Extrait du journal d’audit, du plus récent au plus ancien.</p>
            </div>
            <Link href="/admin/audit" className={`${secondaryButtonClass} h-9 px-4 text-[13px]`}>
              Journal complet
            </Link>
          </div>
          <ul className="mt-4 flex flex-col gap-2">
            {recentAudit.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 py-2.5 text-[12.5px]">
                <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 font-mono text-[11.5px] font-semibold text-[var(--ink)] ring-1 ring-[var(--line)]">
                    {entry.action}
                  </span>
                  <span className="font-medium text-[var(--ink)]">{entry.actorName}</span>
                  <span className="text-[var(--muted)]">· {ROLE_LABELS[entry.actorRole]}</span>
                </span>
                <span className="text-[11.5px] text-[var(--muted)]">{timeAgo(entry.createdAt)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  )
}
