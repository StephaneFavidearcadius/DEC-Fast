'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { File01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassSelect, type GlassSelectOption } from '@/components/liquid-glass/glass-select'
import { EmptyState, PageLead, PageLoading, Panel, linkClass, secondaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { RequestStatusPill } from '@/components/shared/request-parts'
import { formatDateTime, timeAgo } from '@/lib/decfast/format'
import { visibleRequests } from '@/lib/decfast/service'
import type { RequestStatus } from '@/lib/decfast/types'
import { STATUS_META, STATUS_ORDER } from '@/lib/decfast/workflow'

const PAGE_SIZE = 8

export function AdminRequestsView() {
  const searchParams = useSearchParams()
  const { state, session } = useApp()
  const [status, setStatus] = useState<string>(() => {
    const initial = searchParams.get('statut')
    return initial && STATUS_ORDER.includes(initial as RequestStatus) ? initial : 'all'
  })
  const [typeId, setTypeId] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'recent' | 'oldest' | 'status'>('recent')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const initial = searchParams.get('statut')
    if (initial && STATUS_ORDER.includes(initial as RequestStatus)) {
      setStatus(initial)
      setPage(1)
    }
    const intendedType = searchParams.get('type')
    if (intendedType) {
      setTypeId(intendedType)
      setPage(1)
    }
  }, [searchParams])

  const requests = useMemo(() => visibleRequests(state, session), [state, session])

  useEffect(() => {
    setPage(1)
  }, [status, typeId, query, sort])

  if (!state) return <PageLoading label="Chargement de la file de demandes" />

  const filtered = requests
    .filter((request) => status === 'all' || request.status === status)
    .filter((request) => typeId === 'all' || request.documentTypeId === typeId)
    .filter((request) => {
      const needle = query.trim().toLowerCase()
      if (!needle) return true
      const citizen = state.accounts.find((item) => item.id === request.citizenId)
      const type = state.documentTypes.find((item) => item.id === request.documentTypeId)
      const haystack = [
        request.reference,
        citizen ? `${citizen.firstName} ${citizen.lastName}` : '',
        citizen && 'npiDemo' in citizen ? citizen.npiDemo : '',
        type?.name ?? '',
        type?.code ?? '',
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
    .sort((a, b) => {
      if (sort === 'oldest') return a.updatedAt.localeCompare(b.updatedAt)
      if (sort === 'status') return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
      return b.updatedAt.localeCompare(a.updatedAt)
    })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const statusOptions: GlassSelectOption[] = [
    { value: 'all', label: `Tous les statuts (${requests.length})` },
    ...STATUS_ORDER.map((item) => ({
      value: item,
      label: `${STATUS_META[item].label} (${requests.filter((request) => request.status === item).length})`,
    })),
  ]
  const typeOptions: GlassSelectOption[] = [
    { value: 'all', label: 'Tous les documents' },
    ...state.documentTypes.map((type) => ({
      value: type.id,
      label: `${type.shortName}${type.isActive ? '' : ' (inactif)'}`,
    })),
  ]

  const hasActiveFilters = status !== 'all' || typeId !== 'all' || query.trim().length > 0

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow="File de traitement"
        title="Demandes de démonstration"
        description="Recherchez un dossier par référence, citoyen ou document, puis filtrez par statut pour prioriser la vérification, les compléments et la préparation des documents."
      />

      <Panel className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_240px_240px_170px] xl:items-end">
          <GlassInput
            name="search-admin-requests"
            type="search"
            size="sm"
            placeholder="Référence, citoyen, NPI fictif ou document"
            value={query}
            onValueChange={setQuery}
            start={<HugeiconsIcon icon={Search01Icon} />}
            clearLabel="Effacer la recherche"
            className="w-full"
          />
          <GlassSelect
            label="Statut"
            options={statusOptions}
            value={status}
            onValueChange={(value) => setStatus(value ?? 'all')}
            className="w-full"
          />
          <GlassSelect
            label="Type de document"
            options={typeOptions}
            value={typeId}
            onValueChange={(value) => setTypeId(value ?? 'all')}
            className="w-full"
          />
          <div>
            <label htmlFor="sort-admin-requests" className="mb-2 block px-1 text-[10.5px] font-semibold tracking-[0.12em] text-[var(--muted)] uppercase">
              Trier par
            </label>
            <select
              id="sort-admin-requests"
              value={sort}
              onChange={(event) => setSort(event.target.value as typeof sort)}
              className="h-10 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            >
              <option value="recent">Mise à jour récente</option>
              <option value="oldest">Plus ancienne</option>
              <option value="status">Statut</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[12px] text-[var(--muted)]">
            {filtered.length} demande{filtered.length > 1 ? 's' : ''} correspond{filtered.length > 1 ? 'ent' : ''} aux critères
            {hasActiveFilters ? ` sur ${requests.length} au total` : ''}.
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => {
                setStatus('all')
                setTypeId('all')
                setQuery('')
              }}
              className="text-[12.5px] font-semibold text-[var(--brand-ink)] underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            >
              Réinitialiser les filtres
            </button>
          ) : null}
        </div>
      </Panel>

      {filtered.length === 0 ? (
        <Panel className="p-6">
          <EmptyState
            icon={<HugeiconsIcon icon={hasActiveFilters ? Search01Icon : File01Icon} className="size-5" />}
            title={hasActiveFilters ? 'Aucune demande ne correspond à ces critères' : 'Aucune demande dans la file'}
            description={
              hasActiveFilters
                ? 'Modifiez le statut, le type de document ou la recherche pour élargir les résultats.'
                : 'Les demandes déposées par les citoyens de démonstration apparaîtront ici dès leur soumission.'
            }
          >
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => {
                  setStatus('all')
                  setTypeId('all')
                  setQuery('')
                }}
                className={secondaryButtonClass}
              >
                Réinitialiser les filtres
              </button>
            ) : null}
          </EmptyState>
        </Panel>
      ) : (
        <>
          <Panel className="min-w-0 overflow-hidden">
            <div className="dec-table-scroll">
              <table className="w-full min-w-[960px] border-collapse text-left">
                <thead className="bg-[var(--soft)] text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase">
                  <tr>
                    <th className="px-5 py-3">Référence</th>
                    <th className="px-4 py-3">Citoyen</th>
                    <th className="px-4 py-3">Document</th>
                    <th className="px-4 py-3">Statut</th>
                    <th className="px-4 py-3">Pièces</th>
                    <th className="px-4 py-3">Agent référent</th>
                    <th className="px-4 py-3">Soumise le</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((request) => {
                    const citizen = state.accounts.find((item) => item.id === request.citizenId)
                    const type = state.documentTypes.find((item) => item.id === request.documentTypeId)
                    const agent = request.assignedAgentId ? state.accounts.find((item) => item.id === request.assignedAgentId) : undefined
                    const toCheck = request.documents.filter((document) => document.status === 'to_replace' || document.status === 'non_compliant').length
                    return (
                      <tr key={request.id} className="border-t border-[var(--line)] align-top transition-colors hover:bg-[var(--soft)]/60">
                        <td className="px-5 py-3.5">
                          <Link href={`/admin/demandes/${request.id}`} className="font-mono text-[12.5px] font-semibold text-[var(--brand-ink)] hover:underline">
                            {request.reference}
                          </Link>
                          <p className="mt-0.5 text-[11.5px] text-[var(--muted)]">Maj {timeAgo(request.updatedAt)}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-[13px] font-semibold">{citizen ? `${citizen.firstName} ${citizen.lastName}` : 'Citoyen inconnu'}</p>
                          <p className="mt-0.5 font-mono text-[11.5px] text-[var(--muted)]">
                            {citizen && 'npiDemo' in citizen ? citizen.npiDemo : 'NPI indisponible'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-[13px] font-medium">{type?.shortName ?? 'Document'}</p>
                          <p className="mt-0.5 text-[11.5px] text-[var(--muted)]">{type?.category ?? ''}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <RequestStatusPill status={request.status} />
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-[13px] font-medium tabular-nums">{request.documents.length} jointe{request.documents.length > 1 ? 's' : ''}</p>
                          {toCheck > 0 ? (
                            <p className="mt-0.5 text-[11.5px] font-medium text-amber-800 dark:text-amber-200">{toCheck} à revoir</p>
                          ) : (
                            <p className="mt-0.5 text-[11.5px] text-[var(--muted)]">Aucune pièce signalée</p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-[12.5px] text-[var(--muted)]">
                          {agent ? `${agent.firstName} ${agent.lastName}` : <span className="italic">Non assigné</span>}
                        </td>
                        <td className="px-4 py-3.5 text-[12px] text-[var(--muted)]">{formatDateTime(request.submittedAt)}</td>
                        <td className="px-5 py-3.5 text-right">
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
          </Panel>

          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12.5px] text-[var(--muted)]">
                Page {safePage} sur {totalPages} · {filtered.length} demandes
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
    </div>
  )
}
