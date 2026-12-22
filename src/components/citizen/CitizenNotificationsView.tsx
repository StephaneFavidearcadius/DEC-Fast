'use client'

import { HugeiconsIcon } from '@hugeicons/react'
import { CheckmarkCircle02Icon, InboxIcon, Notification01Icon } from '@hugeicons/core-free-icons'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import { GlassTabs, type GlassTabOption } from '@/components/liquid-glass'
import { toast } from '@/components/liquid-glass/glass-toast'
import { EmptyState, PageLead, PageLoading, Panel, primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'
import { notificationIcon } from '@/components/dashboard/NotificationsBell'
import { useApp } from '@/components/providers/AppProvider'
import { timeAgo } from '@/lib/decfast/format'
import { notificationsFor } from '@/lib/decfast/service'
import type { AppNotification } from '@/lib/decfast/types'

type FilterId = 'all' | 'unread' | 'requests'

export function CitizenNotificationsView() {
  const router = useRouter()
  const { state, session, markNotificationRead, markAllNotificationsRead } = useApp()
  const [filter, setFilter] = useState<FilterId>('all')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [markingAll, setMarkingAll] = useState(false)

  const notifications = useMemo(() => notificationsFor(state, session?.userId), [state, session])
  const unreadCount = notifications.filter((item) => !item.readAt).length

  if (!state) return <PageLoading label="Chargement des notifications" />

  const filtered = notifications.filter((notification) => {
    if (filter === 'unread') return !notification.readAt
    if (filter === 'requests') return Boolean(notification.requestId)
    return true
  })

  const options: GlassTabOption<FilterId>[] = [
    {
      value: 'all',
      label: (
        <span className="inline-flex items-center gap-1.5">
          Toutes
          <span className="rounded-full bg-black/5 px-1.5 text-[11px] font-semibold tabular-nums dark:bg-white/10">{notifications.length}</span>
        </span>
      ),
    },
    {
      value: 'unread',
      label: (
        <span className="inline-flex items-center gap-1.5">
          Non lues
          <span className="rounded-full bg-black/5 px-1.5 text-[11px] font-semibold tabular-nums dark:bg-white/10">{unreadCount}</span>
        </span>
      ),
    },
    {
      value: 'requests',
      label: (
        <span className="inline-flex items-center gap-1.5">
          Liées à une demande
          <span className="rounded-full bg-black/5 px-1.5 text-[11px] font-semibold tabular-nums dark:bg-white/10">
            {notifications.filter((item) => item.requestId).length}
          </span>
        </span>
      ),
    },
  ]

  const openNotification = async (notification: AppNotification) => {
    if (!notification.readAt) {
      setBusyId(notification.id)
      await markNotificationRead(notification.id)
      setBusyId(null)
    }
    if (notification.requestId) router.push(`/citoyen/demandes/${notification.requestId}`)
  }

  const markAll = async () => {
    if (unreadCount === 0) return
    setMarkingAll(true)
    const result = await markAllNotificationsRead()
    setMarkingAll(false)
    if (result.ok) {
      toast.success('Notifications marquées comme lues', {
        description: `${result.value.count} notification${result.value.count > 1 ? 's' : ''} mise${result.value.count > 1 ? 's' : ''} à jour.`,
      })
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <PageLead
        eyebrow="Centre de notifications"
        title="Suivez l’activité de vos demandes"
        description="Chaque changement important de statut, demande de complément, document disponible ou observation du service vous est notifié ici. Dans cette démonstration, aucune notification n’est envoyée par SMS ou e-mail."
      >
        {unreadCount > 0 ? (
          <button type="button" onClick={() => void markAll()} disabled={markingAll} className={secondaryButtonClass}>
            <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
            {markingAll ? 'Mise à jour' : 'Tout marquer comme lu'}
          </button>
        ) : null}
      </PageLead>

      <Panel className="p-4 sm:p-5">
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <GlassTabs
            className="dec-tabs"
            aria-label="Filtrer les notifications"
            options={options}
            value={filter}
            onValueChange={(value) => setFilter((value as FilterId) ?? 'all')}
          />
        </div>
      </Panel>

      {filtered.length === 0 ? (
        <Panel className="p-6">
          <EmptyState
            icon={<HugeiconsIcon icon={filter === 'unread' ? CheckmarkCircle02Icon : InboxIcon} className="size-5" />}
            title={
              filter === 'unread'
                ? 'Aucune notification non lue'
                : filter === 'requests'
                  ? 'Aucune notification liée à une demande'
                  : 'Aucune notification pour le moment'
            }
            description={
              filter === 'unread'
                ? 'Toutes vos notifications ont été consultées.'
                : 'Les changements de statut de vos demandes et les observations du service apparaîtront dans cette liste.'
            }
          >
            {filter !== 'all' ? (
              <button type="button" onClick={() => setFilter('all')} className={primaryButtonClass}>
                Afficher toutes les notifications
              </button>
            ) : null}
          </EmptyState>
        </Panel>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {filtered.map((notification) => {
            const unread = !notification.readAt
            return (
              <li key={notification.id}>
                <div
                  className={`flex flex-col gap-3 rounded-3xl border p-4 shadow-[var(--panel-shadow)] transition-colors sm:flex-row sm:items-start sm:gap-4 sm:px-5 ${
                    unread
                      ? 'border-[var(--brand-soft)] bg-[var(--brand-soft)]/55'
                      : 'border-[var(--line)] bg-[var(--surface)]'
                  }`}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[var(--surface)] text-[var(--brand-ink)] ring-1 ring-[var(--line)]">
                    <HugeiconsIcon icon={notificationIcon(notification.type)} className="size-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[14px] leading-snug font-semibold">{notification.title}</p>
                      {unread ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand)] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                          Non lue
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">{notification.body}</p>
                    <p className="mt-1.5 text-[11.5px] font-medium text-[var(--faint)]">{timeAgo(notification.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
                    {notification.requestId ? (
                      <button
                        type="button"
                        disabled={busyId === notification.id}
                        onClick={() => void openNotification(notification)}
                        className={`${primaryButtonClass} h-9 px-4 text-[13px]`}
                      >
                        Ouvrir le dossier
                      </button>
                    ) : null}
                    {unread ? (
                      <button
                        type="button"
                        disabled={busyId === notification.id}
                        onClick={() => {
                          setBusyId(notification.id)
                          void markNotificationRead(notification.id).then(() => setBusyId(null))
                        }}
                        className={`${secondaryButtonClass} h-9 px-4 text-[13px]`}
                      >
                        <HugeiconsIcon icon={Notification01Icon} className="size-3.5" />
                        Marquer comme lue
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
