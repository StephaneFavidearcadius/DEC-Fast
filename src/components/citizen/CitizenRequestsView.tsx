'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowRight01Icon,
  File01Icon,
  PlusSignIcon,
  Search01Icon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { useMemo, useState } from 'react'

import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassTabs, type GlassTabOption } from '@/components/liquid-glass'
import { EmptyState, PageLead, PageLoading, Panel, primaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { DocumentTypeIcon } from '@/components/shared/document-type-icon'
import { RequestStatusPill } from '@/components/shared/request-parts'
import { timeAgo } from '@/lib/decfast/format'
import { typeOfRequest, visibleRequests } from '@/lib/decfast/service'
import type { RequestRecord } from '@/lib/decfast/types'

type FilterId = 'all' | 'open' | 'waiting' | 'available' | 'closed'

const FILTERS: Record<FilterId, { label: string; test: (status: RequestRecord['status']) => boolean }> = {
  all: { label: 'Toutes', test: () => true },
  open: {
    label: 'En cours',
    test: (status) => status === 'submitted' || status === 'under_review' || status === 'processing' || status === 'document_preparation',
  },
  waiting: { label: 'Complément requis', test: (status) => status === 'additional_info_required' },
  available: { label: 'Document disponible', test: (status) => status === 'available' || status === 'completed' },
  closed: { label: 'Rejetées', test: (status) => status === 'rejected' },
}

export function CitizenRequestsView() {
  const { state, session } = useApp()
  const [filter, setFilter] = useState<FilterId>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'recent' | 'oldest' | 'status'>('recent')

  const requests = useMemo(() => visibleRequests(state!, session), [state, session])

  if (!state) return <PageLoading label="Chargement de vos demandes" />

  const filtered = requests
    .filter((request) => FILTERS[filter].test(request.status))
    .filter((request) => {
      const needle = query.trim().toLowerCase()
      if (!needle) return true
      const type = typeOfRequest(state, request)
      return (
        request.reference.toLowerCase().includes(needle) ||
        (type?.name ?? '').toLowerCase().includes(needle) ||
        (type?.shortName ?? '').toLowerCase().includes(needle)
      )
    })
    .sort((a, b) => {
      if (sort === 'oldest') return a.updatedAt.localeCompare(b.updatedAt)
      if (sort === 'status') return a.status.localeCompare(b.status)
      return b.updatedAt.localeCompare(a.updatedAt)
    })

  const options: GlassTabOption<FilterId>[] = (Object.keys(FILTERS) as FilterId[]).map((id) => {
    const count = requests.filter((request) => FILTERS[id].test(request.status)).length
    return {
      value: id,
      label: (
        <span className="inline-flex items-center gap-1.5">
          {FILTERS[id].label}
          <span className="rounded-full bg-black/5 px-1.5 text-[11px] font-semibold tabular-nums dark:bg-white/10">{count}</span>
        </span>
      ),
    }
  })

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow="Suivi des demandes"
        title="Mes demandes de documents"
        description="Chaque demande fictive dispose de sa référence, de son historique et des pièces transmises. Filtrez par statut ou recherchez par référence ou type de document."
      >
        <Link href="/citoyen/demandes/nouvelle" className={`${primaryButtonClass} h-11 px-5`}>
          <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
          Nouvelle demande
        </Link>
      </PageLead>

      <Panel className="p-4 sm:p-5">
        <div className="flex flex-col gap-3">
          <div className="-mx-1 overflow-x-auto px-1 pb-1">
            <GlassTabs
              className="dec-tabs"
              aria-label="Filtrer les demandes par statut"
              options={options}
              value={filter}
              onValueChange={(value) => setFilter((value as FilterId) ?? 'all')}
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <GlassInput
                name="search-requests"
                type="search"
                size="sm"
                placeholder="Rechercher une référence ou un document"
                value={query}
                onValueChange={setQuery}
                start={<HugeiconsIcon icon={Search01Icon} />}
                clearLabel="Effacer la recherche"
                className="w-full"
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="sort-requests" className="text-[12px] font-semibold text-[var(--muted)]">
                Trier par
              </label>
              <select
                id="sort-requests"
                value={sort}
                onChange={(event) => setSort(event.target.value as typeof sort)}
                className="h-10 rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
              >
                <option value="recent">Mise à jour récente</option>
                <option value="oldest">Plus ancienne</option>
                <option value="status">Statut</option>
              </select>
            </div>
          </div>
        </div>
      </Panel>

      {requests.length === 0 ? (
        <Panel className="p-6">
          <EmptyState
            icon={<HugeiconsIcon icon={File01Icon} className="size-5" />}
            title="Aucune demande enregistrée"
            description="Commencez par choisir un document de démonstration : diplôme, attestation ou relevé de notes fictif."
          >
            <Link href="/citoyen/demandes/nouvelle" className={primaryButtonClass}>
              <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
              Déposer une demande
            </Link>
          </EmptyState>
        </Panel>
      ) : filtered.length === 0 ? (
        <Panel className="p-6">
          <EmptyState
            icon={<HugeiconsIcon icon={Search01Icon} className="size-5" />}
            title="Aucune demande ne correspond à ces critères"
            description="Modifiez le filtre de statut ou effacez la recherche pour retrouver l’ensemble de vos demandes."
          >
            <button
              type="button"
              onClick={() => {
                setFilter('all')
                setQuery('')
              }}
              className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--soft-strong)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
            >
              Réinitialiser les filtres
            </button>
          </EmptyState>
        </Panel>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((request) => {
            const type = typeOfRequest(state, request)
            return (
              <li key={request.id}>
                <Link
                  href={`/citoyen/demandes/${request.id}`}
                  className="group flex flex-col gap-3 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--panel-shadow)] transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none sm:flex-row sm:items-center sm:gap-4 sm:px-5"
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                    <DocumentTypeIcon icon={type?.icon ?? 'diploma'} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="truncate text-[15px] font-semibold tracking-[-0.01em]">{type?.name ?? 'Document'}</span>
                      <RequestStatusPill status={request.status} />
                    </span>
                    <span className="mt-1 block text-[12.5px] text-[var(--muted)]">
                      Réf. <span className="font-semibold text-[var(--ink)] tabular-nums">{request.reference}</span> ·{' '}
                      {request.documents.length} pièce{request.documents.length > 1 ? 's' : ''} · mise à jour {timeAgo(request.updatedAt)}
                    </span>
                    {request.status === 'additional_info_required' ? (
                      <span className="mt-1.5 block text-[12px] font-medium text-amber-800 dark:text-amber-200">
                        Un complément est attendu : ouvrez le dossier pour transmettre une pièce ou consulter le motif.
                      </span>
                    ) : null}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-[var(--brand-ink)]">
                    Ouvrir le dossier
                    <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
