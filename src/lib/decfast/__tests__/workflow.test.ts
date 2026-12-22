import { describe, expect, it } from 'vitest'

import { createSeedState } from '../seed'
import * as service from '../service'
import type { AppState, RequestRecord, Session } from '../types'
import { allowedActionsFor, canRunAction } from '../workflow'

const NOW = new Date('2026-06-15T10:00:00.000Z')

function seed(): AppState {
  return createSeedState(NOW)
}

function loginStaff(state: AppState, email: 'agent@decfast.demo' | 'admin@decfast.demo'): Session {
  const result = service.signInStaff(state, email, 'DecFast2026!', 1_000_000)
  if (!result.ok) throw new Error('Connexion agent impossible')
  return result.value.session
}

function request(state: AppState, id: string): RequestRecord {
  const found = state.requests.find((item) => item.id === id)
  if (!found) throw new Error(`Demande ${id} introuvable`)
  return found
}

describe('règles de workflow', () => {
  it('propose les actions autorisées selon le statut courant', () => {
    expect(allowedActionsFor('submitted').map((action) => action.id).sort()).toEqual(['reject', 'take_charge'])
    expect(allowedActionsFor('under_review').map((action) => action.id).sort()).toEqual([
      'accept',
      'reject',
      'request_info',
    ])
    expect(allowedActionsFor('document_preparation').map((action) => action.id).sort()).toEqual([
      'make_available',
      'reject',
    ])
    expect(allowedActionsFor('completed')).toEqual([])
    expect(allowedActionsFor('rejected')).toEqual([])
    expect(canRunAction('available', 'close')).toBe(true)
    expect(canRunAction('available', 'accept')).toBe(false)
  })

  it('refuse une transition depuis un statut incompatible', () => {
    const state = seed()
    const session = loginStaff(state, 'agent@decfast.demo')
    const result = service.transitionRequest(state, session, 'req-005', { actionId: 'accept' }, NOW)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toMatch(/impossible depuis le statut/i)
    expect(request(state, 'req-005').status).toBe('submitted')
  })

  it('prend en charge un dossier soumis, désigne l’agent référent et notifie le citoyen', () => {
    const state = seed()
    const session = loginStaff(state, 'agent@decfast.demo')
    const notificationsBefore = state.notifications.length
    const result = service.transitionRequest(
      state,
      session,
      'req-005',
      { actionId: 'take_charge', comment: 'Dossier reçu pour contrôle.' },
      NOW,
    )
    expect(result.ok).toBe(true)
    const updated = request(state, 'req-005')
    expect(updated.status).toBe('under_review')
    expect(updated.assignedAgentId).toBe('agt-001')
    expect(updated.history.at(-1)?.fromStatus).toBe('submitted')
    expect(updated.history.at(-1)?.toStatus).toBe('under_review')
    expect(updated.comments.at(-1)?.visibility).toBe('internal')
    expect(state.notifications).toHaveLength(notificationsBefore + 1)
    expect(state.notifications[0].type).toBe('request_taken')
    expect(state.auditLogs[0].action).toBe('request.taken_charge')
  })

  it('exige un motif pour demander un complément ou rejeter', () => {
    const state = seed()
    const session = loginStaff(state, 'agent@decfast.demo')
    const noReason = service.transitionRequest(state, session, 'req-002', { actionId: 'request_info', comment: '' }, NOW)
    expect(noReason.ok).toBe(false)
    if (!noReason.ok) expect(noReason.fieldErrors?.comment).toBeDefined()

    const tooShort = service.transitionRequest(state, session, 'req-002', { actionId: 'request_info', comment: 'ok' }, NOW)
    expect(tooShort.ok).toBe(false)

    const rejectNoReason = service.transitionRequest(state, session, 'req-002', { actionId: 'reject' }, NOW)
    expect(rejectNoReason.ok).toBe(false)
    expect(request(state, 'req-002').status).toBe('under_review')
  })

  it('transmet le motif au citoyen lors d’une demande de complément', () => {
    const state = seed()
    const session = loginStaff(state, 'agent@decfast.demo')
    const result = service.transitionRequest(
      state,
      session,
      'req-002',
      { actionId: 'request_info', comment: 'Le relevé de notes est trop sombre, merci d’envoyer un fichier lisible.', commentVisibility: 'internal' },
      NOW,
    )
    expect(result.ok).toBe(true)
    const updated = request(state, 'req-002')
    expect(updated.status).toBe('additional_info_required')
    const lastComment = updated.comments.at(-1)
    expect(lastComment?.visibility).toBe('citizen')
    expect(state.notifications[0].type).toBe('additional_info_required')
    expect(service.citizenVisibleComments(updated).some((comment) => comment.body.includes('trop sombre'))).toBe(true)
  })

  it('déroule le parcours complet jusqu’à l’émission du document puis la clôture', () => {
    const state = seed()
    const session = loginStaff(state, 'agent@decfast.demo')
    const id = 'req-005'

    const steps = [
      { actionId: 'take_charge' },
      { actionId: 'accept', comment: 'Pièces conformes.' },
      { actionId: 'start_preparation' },
      { actionId: 'make_available' },
    ] as const

    for (const step of steps) {
      const result = service.transitionRequest(state, session, id, step, NOW)
      expect(result.ok).toBe(true)
    }

    const updated = request(state, id)
    expect(updated.status).toBe('available')
    const issued = service.issuedDocumentForRequest(state, id)
    expect(issued).toBeDefined()
    expect(issued?.isDemoDocument).toBe(true)
    expect(issued?.documentReference).toMatch(/^DEC-DOC-2026-[A-Z0-9]{6}$/)
    expect(issued?.verificationToken).toHaveLength(24)
    expect(issued?.revokedAt).toBeUndefined()

    const outcome = service.buildVerificationOutcome(state, issued!.verificationToken)
    expect(outcome.status).toBe('valid')

    const close = service.transitionRequest(state, session, id, { actionId: 'close' }, NOW)
    expect(close.ok).toBe(true)
    expect(request(state, id).status).toBe('completed')
    expect(service.issuedDocumentForRequest(state, id)).toBeDefined()
    expect(allowedActionsFor(request(state, id).status)).toEqual([])
  })

  it('rejette définitivement une demande avec un motif visible du citoyen', () => {
    const state = seed()
    const session = loginStaff(state, 'agent@decfast.demo')
    const result = service.transitionRequest(
      state,
      session,
      'req-003',
      { actionId: 'reject', comment: 'Les informations ne correspondent pas aux pièces transmises.' },
      NOW,
    )
    expect(result.ok).toBe(true)
    const updated = request(state, 'req-003')
    expect(updated.status).toBe('rejected')
    expect(updated.comments.at(-1)?.visibility).toBe('citizen')
    const retry = service.transitionRequest(state, session, 'req-003', { actionId: 'resume_review' }, NOW)
    expect(retry.ok).toBe(false)
  })
})

describe('commentaires, revue des pièces et révocation', () => {
  it('distingue note interne et observation visible du citoyen', () => {
    const state = seed()
    const session = loginStaff(state, 'agent@decfast.demo')
    const before = state.notifications.length

    const internal = service.addStaffComment(
      state,
      session,
      'req-002',
      { body: 'Note interne : vérifier la lisibilité du fichier.', visibility: 'internal' },
      NOW,
    )
    expect(internal.ok).toBe(true)
    expect(state.notifications).toHaveLength(before)
    expect(service.citizenVisibleComments(request(state, 'req-002')).some((comment) => comment.body.includes('Note interne'))).toBe(false)

    const citizen = service.addStaffComment(
      state,
      session,
      'req-002',
      { body: 'Merci de préciser votre adresse fictive.', visibility: 'citizen' },
      NOW,
    )
    expect(citizen.ok).toBe(true)
    expect(state.notifications).toHaveLength(before + 1)
    expect(state.notifications[0].type).toBe('staff_message')
    expect(service.citizenVisibleComments(request(state, 'req-002')).some((comment) => comment.body.includes('adresse fictive'))).toBe(true)
  })

  it('enregistre la vérification d’une pièce justificative', () => {
    const state = seed()
    const session = loginStaff(state, 'agent@decfast.demo')
    const doc = request(state, 'req-002').documents[0]
    const result = service.reviewRequestDocument(
      state,
      session,
      'req-002',
      { documentId: doc.id, status: 'to_replace', note: 'Document peu lisible.' },
      NOW,
    )
    expect(result.ok).toBe(true)
    const updated = request(state, 'req-002').documents.find((item) => item.id === doc.id)!
    expect(updated.status).toBe('to_replace')
    expect(updated.reviewNote).toBe('Document peu lisible.')
    expect(state.auditLogs[0].action).toBe('request.document_reviewed')
  })

  it('révoque un document avec motif et fait basculer la vérification publique en « révoqué »', () => {
    const state = seed()
    const session = loginStaff(state, 'admin@decfast.demo')
    const issued = service.issuedDocumentForRequest(state, 'req-001')!
    const previousToken = issued.verificationToken

    const noReason = service.revokeIssuedDocument(state, session, issued.id, '', NOW)
    expect(noReason.ok).toBe(false)

    const result = service.revokeIssuedDocument(state, session, issued.id, 'Erreur constatée dans le document de démonstration.', NOW)
    expect(result.ok).toBe(true)
    expect(issued.revokedAt).toBeTruthy()
    expect(issued.revocationReason).toMatch(/Erreur constatée/)

    const outcome = service.buildVerificationOutcome(state, previousToken)
    expect(outcome.status).toBe('revoked')
    expect(outcome.revokedAt).toBeTruthy()
    expect(outcome.documentReference).toBe(issued.documentReference)

    const again = service.revokeIssuedDocument(state, session, issued.id, 'Deuxième révocation', NOW)
    expect(again.ok).toBe(false)
    expect(state.notifications[0].type).toBe('document_revoked')
    expect(state.auditLogs[0].action).toBe('document.revoked')
  })
})

describe('statistiques et notifications', () => {
  it('calcule la répartition des demandes par statut', () => {
    const state = seed()
    const stats = service.statsForRequests(state.requests)
    expect(stats.total).toBe(state.requests.length)
    const sum = stats.submitted + stats.under_review + stats.additional_info_required + stats.processing + stats.document_preparation + stats.available + stats.completed + stats.rejected
    expect(sum).toBe(stats.total)
  })

  it('marque une notification comme lue puis toutes les notifications du citoyen', () => {
    const state = seed()
    service.startCitizenOtp(state, '9900000000001', 1_000_000)
    const verified = service.verifyCitizenOtp(state, '9900000000001', state.settings.demoOtpCode, 1_030_000)
    if (!verified.ok) throw new Error('Connexion citoyen impossible')
    const session = verified.value.session
    const notifications = service.notificationsFor(state, session.userId)
    expect(notifications.length).toBeGreaterThan(0)
    const firstUnread = notifications.find((notification) => !notification.readAt)!
    const one = service.markNotificationRead(state, session, firstUnread.id, NOW)
    expect(one.ok).toBe(true)
    expect(state.notifications.find((notification) => notification.id === firstUnread.id)?.readAt).toBe(NOW.toISOString())
    const all = service.markAllNotificationsRead(state, session, NOW)
    expect(all.ok).toBe(true)
    if (all.ok) expect(all.value.count).toBeGreaterThanOrEqual(0)
    expect(service.notificationsFor(state, session.userId).every((notification) => Boolean(notification.readAt))).toBe(true)
  })
})
