'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Clock01Icon, FileValidationIcon, Search01Icon } from '@hugeicons/core-free-icons'
import Link from 'next/link'
import { useMemo, useState } from 'react'

import { GlassTabs, type GlassTabOption } from '@/components/liquid-glass'
import { useApp } from '@/components/providers/AppProvider'
import { DocumentTypeIcon } from '@/components/shared/document-type-icon'
import { EmptyState, InfoNote, PageLead, PageLoading, Panel, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import type { DocumentType } from '@/lib/decfast/types'

type CategoryFilter = 'all' | DocumentType['category']

export function CatalogView() {
  const { state } = useApp()
  const [category, setCategory] = useState<CategoryFilter>('all')

  const activeTypes = useMemo(
    () => (state ? state.documentTypes.filter((type) => type.isActive) : []),
    [state],
  )

  if (!state) return <PageLoading label="Chargement du catalogue" />

  const options: GlassTabOption<CategoryFilter>[] = [
    { value: 'all', label: `Tous (${activeTypes.length})` },
    ...(['Diplôme', 'Attestation', 'Relevé'] as const)
      .map((item) => ({ value: item as CategoryFilter, label: item }))
      .filter((option) => activeTypes.some((type) => type.category === option.value)),
  ]
  const filtered = category === 'all' ? activeTypes : activeTypes.filter((type) => type.category === category)

  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <PageLead
        eyebrow="Catalogue"
        title="Les documents que vous pouvez demander"
        description="Quatre types de documents fictifs sont proposés par défaut. Chaque fiche détaille les conditions de démonstration, les champs du formulaire et les pièces à transmettre."
      >
        <Link href="/verification-document" className={secondaryButtonClass}>
          <HugeiconsIcon icon={FileValidationIcon} className="size-4" />
          Vérifier un document
        </Link>
      </PageLead>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <GlassTabs
          aria-label="Filtrer les documents par catégorie"
          size="lg"
          value={category}
          onValueChange={setCategory}
          options={options}
          className="dec-tabs self-start"
        />
        <p className="text-[12.5px] text-[var(--muted)]">
          {filtered.length} document{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''} · données fictives
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<HugeiconsIcon icon={Search01Icon} className="size-5" />}
          title="Aucun document dans cette catégorie"
          description="Un administrateur peut activer ou configurer les types de documents depuis le back-office."
        >
          <button type="button" onClick={() => setCategory('all')} className={secondaryButtonClass}>
            Afficher tous les documents
          </button>
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((type) => (
            <Panel key={type.id} className="flex flex-col p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                  <DocumentTypeIcon icon={type.icon} className="size-6" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--soft)] px-2.5 py-1 text-[11.5px] font-semibold text-[var(--muted)]">
                  <HugeiconsIcon icon={Clock01Icon} className="size-3.5" />
                  {type.processingDays} jours (indicatif)
                </span>
              </div>
              <p className="mt-4 text-[11px] font-semibold tracking-[0.14em] text-[var(--brand-ink)] uppercase">{type.category}</p>
              <h2 className="mt-1.5 text-[21px] leading-snug font-semibold tracking-[-0.025em]">{type.name}</h2>
              <p className="mt-2 flex-1 text-[13.5px] leading-relaxed text-[var(--muted)]">{type.description}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--line)] pt-4 text-[12.5px]">
                <div>
                  <dt className="text-[var(--muted)]">Champs du formulaire</dt>
                  <dd className="mt-0.5 font-semibold">{type.formFields.length} champs</dd>
                </div>
                <div>
                  <dt className="text-[var(--muted)]">Pièces à fournir</dt>
                  <dd className="mt-0.5 font-semibold">{type.requiredDocuments.filter((doc) => doc.required).length} pièces obligatoires</dd>
                </div>
              </dl>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link href={`/documents/${type.code}`} className={primaryButtonClass}>
                  Voir les conditions
                  <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
                </Link>
                <Link href={`/documents/${type.code}`} className="rounded-full px-3 py-2 text-[13px] font-semibold text-[var(--brand-ink)] underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none">
                  Détail du document
                </Link>
              </div>
            </Panel>
          ))}
        </div>
      )}

      <InfoNote>
        Les délais, conditions et frais affichés sont des hypothèses de démonstration. Aucune règle administrative
        officielle n’est reproduite et aucun paiement n’est demandé.
      </InfoNote>
    </div>
  )
}
