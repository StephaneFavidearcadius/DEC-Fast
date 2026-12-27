'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  CheckmarkCircle02Icon,
  Edit02Icon,
  InformationCircleIcon,
  PlusSignIcon,
} from '@hugeicons/core-free-icons'
import { useMemo, useState } from 'react'

import { Button, Tabs, type TabOption } from '@/components/controls'
import { Switch } from '@/components/controls/switch'
import { toast } from '@/components/controls/toaster'
import {
  EmptyState,
  InfoNote,
  PageLead,
  PageLoading,
  Panel,
  StatCard,
  StatusPill,
  primaryButtonClass,
  secondaryButtonClass,
  textActionClass,
} from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { CategoryLabel, DocumentTypeIcon } from '@/components/shared/document-type-icon'
import type { DocumentType } from '@/lib/decfast/types'
import { RETRIEVAL_LABELS } from '@/lib/decfast/workflow'

import { DocumentTypeEditorDialog } from './DocumentTypeEditorDialog'

export function AdminDocumentTypesView() {
  const { state, toggleDocumentType } = useApp()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<DocumentType | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all')

  const types = useMemo(() => {
    if (!state) return []
    return state.documentTypes.filter((type) => {
      if (filter === 'active') return type.isActive
      if (filter === 'inactive') return !type.isActive
      return true
    })
  }, [state, filter])

  if (!state) return <PageLoading label="Chargement des types de documents" />

  const activeCount = state.documentTypes.filter((type) => type.isActive).length
  const usageCount = (typeId: string) => state.requests.filter((request) => request.documentTypeId === typeId).length

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (type: DocumentType) => {
    setEditing(type)
    setDialogOpen(true)
  }

  const toggle = async (type: DocumentType) => {
    setTogglingId(type.id)
    const result = await toggleDocumentType(type.id)
    setTogglingId(null)
    if (!result.ok) {
      toast.error('Activation impossible', { description: result.error })
      return
    }
    toast.success(result.value.documentType.isActive ? 'Type de document activé' : 'Type de document désactivé', {
      description: result.value.documentType.isActive
        ? `${result.value.documentType.name} est de nouveau proposé aux citoyens.`
        : `${result.value.documentType.name} n’apparaît plus dans le catalogue public ni dans les nouvelles demandes.`,
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow="Catalogue · Administration"
        title="Types de documents"
        description="Activez ou désactivez un document, ajustez ses conditions, ses champs de formulaire et les pièces justificatives attendues. Les demandes déjà déposées conservent la configuration de leur dossier."
      >
        <Button onClick={openCreate} className={primaryButtonClass}>
          <HugeiconsIcon icon={Add01Icon} className="size-4" />
          Nouveau type de document
        </Button>
      </PageLead>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Types configurés" value={String(state.documentTypes.length)} />
        <StatCard label="Actifs (visibles du public)" value={String(activeCount)} hint="Proposés dans le catalogue" />
        <StatCard label="Inactifs (masqués)" value={String(state.documentTypes.length - activeCount)} />
      </div>

      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <Tabs
          aria-label="Filtrer les types de documents"
          options={
            [
              { value: 'all', label: 'Tous' },
              { value: 'active', label: 'Actifs' },
              { value: 'inactive', label: 'Inactifs' },
            ] as const satisfies readonly TabOption<'all' | 'active' | 'inactive'>[]
          }
          value={filter}
          onValueChange={(value) => setFilter(value ?? 'all')}
        />
      </div>

      {types.length === 0 ? (
        <EmptyState
          title="Aucun type de document ne correspond à ce filtre"
          description="Changez de filtre pour afficher les autres types de documents configurés."
        >
          <Button onClick={() => setFilter('all')} className={secondaryButtonClass}>
            Afficher tous les types
          </Button>
        </EmptyState>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {types.map((type) => {
            const used = usageCount(type.id)
            const requiredDocs = type.requiredDocuments.filter((document) => document.required).length
            return (
              <Panel key={type.id} className={`flex min-w-0 flex-col p-5 ${type.isActive ? '' : 'opacity-85'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span
                      className={`grid size-12 shrink-0 place-items-center rounded-[var(--control-radius)] ${
                        type.isActive ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]' : 'bg-[var(--soft-strong)] text-[var(--muted)]'
                      }`}
                    >
                      <DocumentTypeIcon icon={type.icon} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[16px] leading-snug font-semibold tracking-[-0.01em]">{type.name}</h2>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-[var(--control-radius)] bg-[var(--soft-strong)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--ink)]">
                          {type.code}
                        </span>
                        <CategoryLabel>{type.category}</CategoryLabel>
                        <StatusPill tone={type.isActive ? 'success' : 'muted'}>{type.isActive ? 'Actif' : 'Inactif'}</StatusPill>
                      </div>
                    </div>
                  </div>
                  <Button onClick={() => openEdit(type)} className={`${secondaryButtonClass} dec-btn-sm`}>
                    <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                    Modifier
                  </Button>
                </div>

                <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--muted)]">{type.description}</p>

                <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="dec-metric">
                    <dt className="text-[10.5px] font-semibold tracking-[0.06em] text-[var(--muted)] uppercase">Délai</dt>
                    <dd className="mt-0.5 text-[13px] font-semibold tabular-nums">{type.processingDays} jours</dd>
                  </div>
                  <div className="dec-metric">
                    <dt className="text-[10.5px] font-semibold tracking-[0.06em] text-[var(--muted)] uppercase">Frais indicatifs</dt>
                    <dd className="mt-0.5 text-[13px] font-semibold tabular-nums">
                      {type.demoFee > 0 ? `${type.demoFee.toLocaleString('fr-FR')} FCFA` : 'Gratuits'}
                    </dd>
                  </div>
                  <div className="dec-metric">
                    <dt className="text-[10.5px] font-semibold tracking-[0.06em] text-[var(--muted)] uppercase">Formulaire</dt>
                    <dd className="mt-0.5 text-[13px] font-semibold tabular-nums">{type.formFields.length} champs</dd>
                  </div>
                  <div className="dec-metric">
                    <dt className="text-[10.5px] font-semibold tracking-[0.06em] text-[var(--muted)] uppercase">Pièces</dt>
                    <dd className="mt-0.5 text-[13px] font-semibold tabular-nums">
                      {requiredDocs} obligatoire{requiredDocs > 1 ? 's' : ''} / {type.requiredDocuments.length}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-col gap-2 text-[12px] text-[var(--muted)]">
                  <div className="flex flex-wrap gap-1.5">
                    {type.allowedRetrievalMethods.map((method) => (
                      <span key={method} className="rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium">
                        {RETRIEVAL_LABELS[method]}

                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>
                      <span className="font-semibold text-[var(--ink)]">{used}</span> demande{used > 1 ? 's' : ''} existante{used > 1 ? 's' : ''}
                    </span>
                    <span>Dernière modification le {new Date(type.updatedAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3.5">
                  <div className="min-w-0">
                    <Switch
                      size="sm"
                      checked={type.isActive}
                      disabled={togglingId === type.id}
                      onChange={() => void toggle(type)}
                      label={type.isActive ? 'Proposé aux citoyens' : 'Masqué du catalogue'}
                      description={
                        type.isActive
                          ? 'Visible sur le site public et dans le formulaire de demande.'
                          : 'Invisible du public ; les demandes existantes restent consultables.'
                      }
                    />
                  </div>
                  <Button onClick={() => openEdit(type)} className={textActionClass}>
                    <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                    Configuration complète
                  </Button>
                </div>
              </Panel>
            )
          })}
        </div>
      )}

      <Panel className="flex flex-col gap-3 p-4 sm:p-5">
        <InfoNote>
          <span className="flex items-start gap-2.5">
            <HugeiconsIcon icon={InformationCircleIcon} className="mt-0.5 size-4 shrink-0 text-[var(--brand-ink)]" />
            <span>
              <span className="font-semibold text-[var(--ink)]">Effet de la désactivation :</span> un type inactif disparaît du
              catalogue public et ne peut plus être choisi pour une nouvelle demande. Les demandes déjà déposées restent
              traitées normalement avec le formulaire enregistré dans chaque dossier.
            </span>
          </span>
        </InfoNote>
        <p className="flex items-start gap-2.5 px-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
          <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-[var(--brand-ink)]" />
          <span>
            Chaque création, modification, activation ou désactivation est tracée dans le journal d’audit avec l’auteur et
            l’horodatage.
          </span>
        </p>
      </Panel>

      <DocumentTypeEditorDialog open={dialogOpen} editing={editing} onOpenChange={setDialogOpen} />
    </div>
  )
}
