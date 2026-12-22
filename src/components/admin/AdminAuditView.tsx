'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { Audit01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { useEffect, useMemo, useState } from 'react'

import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassSelect, type GlassSelectOption } from '@/components/liquid-glass/glass-select'
import { EmptyState, PageLead, PageLoading, Panel, StatusPill, secondaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { formatDateTime, timeAgo } from '@/lib/decfast/format'
import { ROLE_LABELS } from '@/lib/decfast/permissions'
import type { AuditLog } from '@/lib/decfast/types'

const PAGE_SIZE = 20

const RESOURCE_OPTIONS: { value: AuditLog['resourceType']; label: string }[] = [
  { value: 'request', label: 'Demandes' },
  { value: 'document', label: 'Documents' },
  { value: 'document_type', label: 'Types de documents' },
  { value: 'account', label: 'Comptes' },
  { value: 'settings', label: 'Paramètres' },
  { value: 'auth', label: 'Authentification' },
]

const ACTION_LABELS: Record<string, string> = {
  'auth.otp_requested': 'Code OTP demandé',
  'auth.citizen_signed_in': 'Connexion citoyen',
  'auth.staff_signed_in': 'Connexion agent',
  'auth.signed_out': 'Déconnexion',
  'request.created': 'Demande déposée',
  'request.document_added': 'Pièces ajoutées ou remplacées',
  'request.taken_charge': 'Prise en charge',
  'request.info_requested': 'Complément demandé',
  'request.review_resumed': 'Vérification reprise',
  'request.accepted': 'Demande acceptée',
  'request.preparation_started': 'Préparation lancée',
  'request.closed': 'Demande clôturée',
  'request.rejected': 'Demande rejetée',
  'request.comment_added': 'Commentaire ajouté',
  'request.document_reviewed': 'Pièce vérifiée',
  'document.issued': 'Document émis',
  'document.revoked': 'Document révoqué',
  'document_type.created': 'Type de document créé',
  'document_type.updated': 'Type de document modifié',
  'document_type.activated': 'Type de document activé',
  'document_type.deactivated': 'Type de document désactivé',
  'account.created': 'Compte créé',
  'account.updated': 'Compte modifié',
  'settings.updated': 'Paramètres modifiés',
}

const RESOURCE_TONES: Record<AuditLog['resourceType'], 'accent' | 'success' | 'warning' | 'muted' | 'danger' | 'neutral'> = {
  request: 'accent',
  document: 'success',
  document_type: 'warning',
  account: 'muted',
  settings: 'neutral',
  auth: 'neutral',
}

function metadataSummary(metadata: AuditLog['metadata']): string {
  if (!metadata || Object.keys(metadata).length === 0) return ''
  return Object.entries(metadata)
    .map(([key, value]) => `${key} : ${String(value)}`)
    .join(' · ')
}

export function AdminAuditView() {
  const { state } = useApp()
  const [resource, setResource] = useState<string>('all')
  const [action, setAction] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const logs = useMemo(() => {
    if (!state) return []
    return state.auditLogs.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [state])

  useEffect(() => {
    setPage(1)
  }, [resource, action, query])

  if (!state) return <PageLoading label="Chargement du journal d’audit" />

  const actions = Array.from(new Set(logs.map((entry) => entry.action))).sort()

  const filtered = logs
    .filter((entry) => resource === 'all' || entry.resourceType === resource)
    .filter((entry) => action === 'all' || entry.action === action)
    .filter((entry) => {
      const needle = query.trim().toLowerCase()
      if (!needle) return true
      const haystack = [
        entry.actorName,
        ROLE_LABELS[entry.actorRole],
        entry.action,
        ACTION_LABELS[entry.action] ?? '',
        entry.resourceType,
        entry.resourceId,
        metadataSummary(entry.metadata),
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const hasFilters = resource !== 'all' || action !== 'all' || query.trim().length > 0

  const resourceOptions: GlassSelectOption[] = [
    { value: 'all', label: `Toutes les ressources (${logs.length})` },
    ...RESOURCE_OPTIONS.map((option) => ({
      value: option.value,
      label: `${option.label} (${logs.filter((entry) => entry.resourceType === option.value).length})`,
    })),
  ]
  const actionOptions: GlassSelectOption[] = [
    { value: 'all', label: 'Toutes les actions' },
    ...actions.map((item) => ({
      value: item,
      label: ACTION_LABELS[item] ?? item,
    })),
  ]

  const resetFilters = () => {
    setResource('all')
    setAction('all')
    setQuery('')
  }

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow="Administration · Traçabilité"
        title="Journal d’audit"
        description="Chaque action sensible de la démonstration est enregistrée : connexions, dépôts et transitions de demandes, vérification des pièces, émission ou révocation d’un document, gestion du catalogue, des comptes et des paramètres."
      />

      <Panel className="p-4 sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_260px_260px] lg:items-end">
          <GlassInput
            name="search-audit"
            type="search"
            size="sm"
            placeholder="Acteur, action, ressource ou détail"
            value={query}
            onValueChange={setQuery}
            start={<HugeiconsIcon icon={Search01Icon} />}
            clearLabel="Effacer la recherche"
            className="w-full"
          />
          <GlassSelect
            label="Type de ressource"
            options={resourceOptions}
            value={resource}
            onValueChange={(value) => setResource(value ?? 'all')}
            className="w-full"
          />
          <GlassSelect
            label="Action"
            options={actionOptions}
            value={action}
            onValueChange={(value) => setAction(value ?? 'all')}
            className="w-full"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12px] text-[var(--muted)]">
            {filtered.length} entrée{filtered.length > 1 ? 's' : ''} {hasFilters ? `sur ${logs.length} au total` : 'dans le journal'}.
            Les entrées les plus récentes apparaissent en premier.
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[12.5px] font-semibold text-[var(--brand-ink)] underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            >
              Réinitialiser les filtres
            </button>
          ) : null}
        </div>
      </Panel>

      {logs.length === 0 ? (
        <Panel className="p-6">
          <EmptyState
            icon={<HugeiconsIcon icon={Audit01Icon} className="size-5" />}
            title="Le journal d’audit est vide"
            description="Les actions réalisées dans la démonstration apparaîtront ici automatiquement."
          />
        </Panel>
      ) : filtered.length === 0 ? (
        <Panel className="p-6">
          <EmptyState
            icon={<HugeiconsIcon icon={Search01Icon} className="size-5" />}
            title="Aucune entrée ne correspond à ces critères"
            description="Modifiez la ressource, l’action ou la recherche pour élargir les résultats."
          >
            <button type="button" onClick={resetFilters} className={secondaryButtonClass}>
              Réinitialiser les filtres
            </button>
          </EmptyState>
        </Panel>
      ) : (
        <>
          <Panel className="min-w-0 overflow-hidden">
            <div className="dec-table-scroll">
              <table className="w-full min-w-[940px] border-collapse text-left">
                <thead className="bg-[var(--soft)] text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                  <tr>
                    <th className="px-5 py-3">Horodatage</th>
                    <th className="px-4 py-3">Acteur</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Ressource</th>
                    <th className="px-4 py-3">Détails</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((entry) => {
                    const summary = metadataSummary(entry.metadata)
                    return (
                      <tr key={entry.id} className="border-t border-[var(--line)] align-top transition-colors hover:bg-[var(--soft)]/60">
                        <td className="px-5 py-3.5">
                          <p className="text-[12.5px] font-medium whitespace-nowrap">{formatDateTime(entry.createdAt)}</p>
                          <p className="mt-0.5 text-[11.5px] text-[var(--muted)]">{timeAgo(entry.createdAt)}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-[13px] font-semibold">{entry.actorName}</p>
                          <p className="mt-0.5 text-[11.5px] text-[var(--muted)]">{ROLE_LABELS[entry.actorRole]}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-[12.5px] font-medium text-[var(--ink)]">{ACTION_LABELS[entry.action] ?? entry.action}</p>
                          <code className="mt-1 inline-block rounded-md bg-[var(--soft-strong)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--muted)]">
                            {entry.action}
                          </code>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusPill tone={RESOURCE_TONES[entry.resourceType] ?? 'neutral'} dot={false}>
                            {RESOURCE_OPTIONS.find((option) => option.value === entry.resourceType)?.label ?? entry.resourceType}
                          </StatusPill>
                          <p className="mt-1 font-mono text-[11px] text-[var(--faint)]">{entry.resourceId}</p>
                        </td>
                        <td className="max-w-[280px] px-4 py-3.5 text-[12px] leading-relaxed break-words whitespace-normal text-[var(--muted)]">
                          {summary || <span className="italic">Aucun détail complémentaire</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Panel>

          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12.5px] text-[var(--muted)]">
                Page {safePage} sur {totalPages} · {filtered.length} entrées
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className={`${secondaryButtonClass} h-9 px-4 text-[13px]`}
                >
                  Précédent
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  className={`${secondaryButtonClass} h-9 px-4 text-[13px]`}
                >
                  Suivant
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}

      <Panel className="p-4 sm:p-5">
        <p className="text-[12.5px] leading-relaxed text-[var(--muted)]">
          Le journal est conservé localement dans ce navigateur, avec les autres données de la démonstration. Une
          réinitialisation complète depuis les paramètres remet le journal dans son état initial.
        </p>
      </Panel>
    </div>
  )
}
