'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowRight01Icon,
  Download04Icon,
  File01Icon,
  PlusSignIcon,
  QrCode01Icon,
} from '@hugeicons/core-free-icons'
import Link from 'next/link'

import { EmptyState, PageLead, PageLoading, Panel, StatCard, linkClass, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { useApp } from '@/components/providers/AppProvider'
import { DocumentTypeIcon } from '@/components/shared/document-type-icon'
import { DownloadPdfButton, RequestStatusPill } from '@/components/shared/request-parts'
import { formatLongDate, timeAgo } from '@/lib/decfast/format'
import { currentAccount, issuedDocumentForRequest, notificationsFor, typeOfRequest, visibleRequests } from '@/lib/decfast/service'

export function CitizenHomeView() {
  const { state, session } = useApp()
  if (!state) return <PageLoading label="Chargement de votre espace" />

  const account = currentAccount(state, session)
  const requests = visibleRequests(state, session).slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const open = requests.filter((request) => request.status !== 'completed' && request.status !== 'rejected')
  const waiting = requests.filter((request) => request.status === 'additional_info_required')
  const notifications = notificationsFor(state, account?.id)
  const unread = notifications.filter((notification) => !notification.readAt)
  const documents = requests
    .map((request) => ({ request, issued: issuedDocumentForRequest(state, request.id) }))
    .filter((entry) => entry.issued && !entry.issued.revokedAt && (entry.request.status === 'available' || entry.request.status === 'completed'))

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow={`Espace citoyen · ${formatLongDate()}`}
        title={`Bonjour ${account?.firstName ?? ''}, où en sont vos démarches ?`}
        description="Retrouvez vos demandes de documents fictifs, les compléments éventuels à fournir et les PDF de démonstration disponibles au téléchargement."
      >
        <Link href="/citoyen/demandes/nouvelle" className={`${primaryButtonClass} h-11 px-5`}>
          <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
          Nouvelle demande
        </Link>
        <Link href="/citoyen/demandes" className={secondaryButtonClass}>
          Toutes mes demandes
          <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
        </Link>
      </PageLead>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Demandes en cours"
          value={String(open.length)}
          caption="Dossiers en vérification, traitement ou préparation"
          icon={<HugeiconsIcon icon={File01Icon} className="size-4" />}
        />
        <StatCard
          label="En attente de complément"
          value={String(waiting.length)}
          caption={waiting.length > 0 ? 'Une pièce ou une précision est attendue' : 'Aucune action requise de votre part'}
          icon={<HugeiconsIcon icon={AlertCircleIcon} className="size-4" />}
        />
        <StatCard
          label="Documents disponibles"
          value={String(documents.length)}
          caption="PDF de démonstration téléchargeables"
          icon={<HugeiconsIcon icon={Download04Icon} className="size-4" />}
        />
        <StatCard
          label="Notifications non lues"
          value={String(unread.length)}
          caption={`${notifications.length} notification${notifications.length > 1 ? 's' : ''} au total`}
          icon={<HugeiconsIcon icon={QrCode01Icon} className="size-4" />}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
        <Panel className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[19px] font-semibold tracking-[-0.02em]">Demandes récentes</h2>
              <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">Les trois dossiers les plus récemment mis à jour.</p>
            </div>
            <Link href="/citoyen/demandes" className={`${secondaryButtonClass} h-9 px-4 text-[13px]`}>
              Tout voir
            </Link>
          </div>

          {requests.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                icon={<HugeiconsIcon icon={File01Icon} className="size-5" />}
                title="Aucune demande pour le moment"
                description="Déposez votre première demande fictive : choisissez un type de document, renseignez le formulaire et transmettez des pièces de démonstration."
              >
                <Link href="/citoyen/demandes/nouvelle" className={primaryButtonClass}>
                  <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
                  Déposer une demande
                </Link>
              </EmptyState>
            </div>
          ) : (
            <ul className="mt-4 flex flex-col gap-2.5">
              {requests.slice(0, 3).map((request) => {
                const type = typeOfRequest(state, request)
                return (
                  <li key={request.id}>
                    <Link
                      href={`/citoyen/demandes/${request.id}`}
                      className="group flex items-center gap-3.5 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3.5 transition-colors hover:border-[var(--brand)] focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:outline-none"
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[var(--brand-soft)] text-[var(--brand-ink)]">
                        <DocumentTypeIcon icon={type?.icon ?? 'diploma'} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="truncate text-[14.5px] font-semibold">{type?.name ?? 'Document'}</span>
                          <RequestStatusPill status={request.status} />
                        </span>
                        <span className="mt-1 block truncate text-[12px] text-[var(--muted)]">
                          <span className="font-semibold text-[var(--ink)] tabular-nums">{request.reference}</span> · mis à jour{' '}
                          {timeAgo(request.updatedAt)}
                        </span>
                      </span>
                      <HugeiconsIcon icon={ArrowRight01Icon} className="size-4 shrink-0 text-[var(--muted)] transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </Panel>

        <div className="flex flex-col gap-5">
          <Panel className="p-5 sm:p-6">
            <h2 className="text-[19px] font-semibold tracking-[-0.02em]">Documents de démonstration</h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">PDF prêts à télécharger et vérifiables par QR code.</p>
            {documents.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-[var(--line-strong)] px-4 py-5 text-center text-[12.5px] leading-relaxed text-[var(--muted)]">
                Aucun document disponible pour l’instant. Vous serez notifié dès qu’un agent rendra un document disponible.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {documents.slice(0, 3).map(({ request, issued }) => {
                  const type = typeOfRequest(state, request)
                  return (
                    <li key={request.id} className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-3.5">
                      <p className="text-[13.5px] font-semibold">{type?.name}</p>
                      <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                        Réf. <span className="font-semibold text-[var(--ink)] tabular-nums">{issued!.documentReference}</span>
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <DownloadPdfButton request={request} issued={issued!} compact />
                        <Link href={`/citoyen/demandes/${request.id}`} className={linkClass + ' text-[12.5px]'}>
                          Ouvrir le dossier
                        </Link>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>

          <Panel className="p-5 sm:p-6">
            <h2 className="text-[16px] font-semibold tracking-[-0.02em]">Besoin d’aide ?</h2>
            <ul className="mt-3 flex flex-col gap-2.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
              <li className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                <span>Une pièce est refusée ou illisible ? Remplacez-la depuis le dossier concerné.</span>
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                <span>Un document est disponible ? Téléchargez-le, puis vérifiez-le depuis la page publique.</span>
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                <span>Utilisez uniquement des informations et des fichiers fictifs : cette démonstration n’a aucune valeur officielle.</span>
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  )
}
