import { describe, expect, it } from 'vitest'

import { CITIZEN_DEMO_NPIS, DEMO_OTP_CODE, STAFF_DEMO_PASSWORD, createSeedState } from '../seed'
import * as service from '../service'
import type { AppState, Session } from '../types'

function seed(): AppState {
  return createSeedState(new Date('2026-06-15T10:00:00.000Z'))
}

function signInCitizen(state: AppState, npi = CITIZEN_DEMO_NPIS[0], now = 1_000_000): Session {
  const started = service.startCitizenOtp(state, npi, now)
  expect(started.ok).toBe(true)
  const verified = service.verifyCitizenOtp(state, npi, state.settings.demoOtpCode, now + 30_000)
  expect(verified.ok).toBe(true)
  if (!verified.ok) throw new Error('Connexion citoyen impossible')
  return verified.value.session
}

describe('authentification citoyen (NPI fictif + OTP de test)', () => {
  it('refuse un NPI qui ne contient pas exactement 13 chiffres', () => {
    const state = seed()
    const result = service.startCitizenOtp(state, '12345', 1_000_000)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.fieldErrors?.npi).toBeDefined()
    }
  })

  it('répond de façon neutre pour un NPI inconnu sans créer de challenge', () => {
    const state = seed()
    const before = state.auditLogs.length
    const result = service.startCitizenOtp(state, '1234567890123', 1_000_000)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value.expiresAt).toBeTruthy()
    }
    expect(Object.keys(state.otpChallenges)).toHaveLength(0)
    expect(state.auditLogs).toHaveLength(before)
  })

  it('prépare un challenge pour un NPI fictif connu et trace la demande', () => {
    const state = seed()
    const result = service.startCitizenOtp(state, CITIZEN_DEMO_NPIS[0], 1_000_000)
    expect(result.ok).toBe(true)
    expect(state.otpChallenges[CITIZEN_DEMO_NPIS[0]]).toBeDefined()
    expect(state.otpChallenges[CITIZEN_DEMO_NPIS[0]].accountId).toBe('cit-001')
    expect(state.auditLogs[0].action).toBe('auth.otp_requested')
  })

  it('applique un délai de latence entre deux demandes de code', () => {
    const state = seed()
    expect(service.startCitizenOtp(state, CITIZEN_DEMO_NPIS[0], 1_000_000).ok).toBe(true)
    const tooSoon = service.startCitizenOtp(state, CITIZEN_DEMO_NPIS[1], 1_010_000)
    expect(tooSoon.ok).toBe(false)
    if (!tooSoon.ok) expect(tooSoon.error).toMatch(/patienter/i)
  })

  it('limite le nombre de demandes de code par fenêtre', () => {
    const state = seed()
    let now = 1_000_000
    let lastError = ''
    for (let attempt = 0; attempt < 7; attempt += 1) {
      const result = service.startCitizenOtp(state, CITIZEN_DEMO_NPIS[0], now)
      if (!result.ok) lastError = result.error
      now += 35_000
    }
    expect(lastError).toMatch(/Trop de demandes/i)
  })

  it('renvoie un message neutre pour un code erroné puis invalide le challenge après 5 échecs', () => {
    const state = seed()
    service.startCitizenOtp(state, CITIZEN_DEMO_NPIS[0], 1_000_000)
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const result = service.verifyCitizenOtp(state, CITIZEN_DEMO_NPIS[0], '000000', 1_010_000)
      expect(result.ok).toBe(false)
      if (!result.ok) expect(result.error).toBe('Code invalide ou expiré. Demandez un nouveau code.')
    }
    expect(state.otpChallenges[CITIZEN_DEMO_NPIS[0]]).toBeUndefined()
    const afterLock = service.verifyCitizenOtp(state, CITIZEN_DEMO_NPIS[0], state.settings.demoOtpCode, 1_020_000)
    expect(afterLock.ok).toBe(false)
  })

  it('refuse un code OTP expiré', () => {
    const state = seed()
    const now = 1_000_000
    service.startCitizenOtp(state, CITIZEN_DEMO_NPIS[0], now)
    const expired = service.verifyCitizenOtp(state, CITIZEN_DEMO_NPIS[0], state.settings.demoOtpCode, now + 11 * 60_000)
    expect(expired.ok).toBe(false)
    expect(state.session).toBeNull()
  })

  it('ouvre une session citoyen avec le code OTP de test valide', () => {
    const state = seed()
    const session = signInCitizen(state)
    expect(session.role).toBe('citizen')
    expect(session.userId).toBe('cit-001')
    expect(state.session).toEqual(session)
    expect(state.otpChallenges[CITIZEN_DEMO_NPIS[0]]).toBeUndefined()
    expect(state.auditLogs[0].action).toBe('auth.citizen_signed_in')
  })
})

describe('authentification du back-office', () => {
  it('refuse des identifiants incorrects avec un message générique', () => {
    const state = seed()
    const unknown = service.signInStaff(state, 'inconnu@decfast.demo', 'mauvais', 1_000_000)
    const wrong = service.signInStaff(state, 'admin@decfast.demo', 'mauvais', 1_000_000)
    expect(unknown.ok).toBe(false)
    expect(wrong.ok).toBe(false)
    if (!unknown.ok && !wrong.ok) expect(unknown.error).toBe(wrong.error)
  })

  it('verrouille temporairement le compte après 5 tentatives échouées', () => {
    const state = seed()
    const now = 1_000_000
    let message = ''
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const result = service.signInStaff(state, 'agent@decfast.demo', 'mauvais', now)
      if (!result.ok) message = result.error
    }
    expect(message).toMatch(/Trop de tentatives/i)
    const blocked = service.signInStaff(state, 'agent@decfast.demo', STAFF_DEMO_PASSWORD, now + 1_000)
    expect(blocked.ok).toBe(false)
    if (!blocked.ok) expect(blocked.error).toMatch(/Trop de tentatives/i)
    const afterLock = service.signInStaff(state, 'agent@decfast.demo', STAFF_DEMO_PASSWORD, now + 6 * 60_000)
    expect(afterLock.ok).toBe(true)
  })

  it('refuse un compte désactivé', () => {
    const state = seed()
    const agent = state.accounts.find((account) => account.id === 'agt-001')
    if (agent) agent.isActive = false
    const result = service.signInStaff(state, 'agent@decfast.demo', STAFF_DEMO_PASSWORD, 1_000_000)
    expect(result.ok).toBe(false)
  })

  it('ouvre une session agent ou administrateur et trace la connexion', () => {
    const state = seed()
    const result = service.signInStaff(state, 'ADMIN@decfast.demo', STAFF_DEMO_PASSWORD, 1_000_000)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value.session.role).toBe('admin')
      expect(result.value.session.userId).toBe('adm-001')
    }
    expect(state.auditLogs[0].action).toBe('auth.staff_signed_in')
  })

  it('révoque la session à la déconnexion', () => {
    const state = seed()
    const login = service.signInStaff(state, 'agent@decfast.demo', STAFF_DEMO_PASSWORD, 1_000_000)
    if (!login.ok) throw new Error('Connexion agent impossible')
    const result = service.signOut(state, state.session, new Date('2026-06-15T10:05:00.000Z'))
    expect(result.ok).toBe(true)
    expect(state.session).toBeNull()
    expect(state.auditLogs[0].action).toBe('auth.signed_out')
  })
})

describe('permissions centralisées', () => {
  it('un agent ne peut ni gérer les comptes, ni les paramètres, ni révoquer un document', () => {
    const state = seed()
    const login = service.signInStaff(state, 'agent@decfast.demo', STAFF_DEMO_PASSWORD, 1_000_000)
    if (!login.ok) throw new Error('Connexion agent impossible')
    const session = state.session

    const createAgent = service.createStaffAccount(state, session, {
      firstName: 'Test',
      lastName: 'Agent',
      email: 'test.agent@decfast.demo',
      password: 'MotDePasse2026!',
      service: 'Service de test',
      role: 'agent',
    })
    expect(createAgent.ok).toBe(false)

    const settings = service.updateSettings(state, session, { maxFileSizeMb: 8 })
    expect(settings.ok).toBe(false)

    const issued = state.issuedDocuments[0]
    const revoke = service.revokeIssuedDocument(state, session, issued.id, 'Motif de test')
    expect(revoke.ok).toBe(false)
  })

  it('un administrateur peut gérer les comptes, les paramètres et révoquer un document', () => {
    const state = seed()
    const login = service.signInStaff(state, 'admin@decfast.demo', STAFF_DEMO_PASSWORD, 1_000_000)
    if (!login.ok) throw new Error('Connexion administrateur impossible')
    const session = state.session

    const created = service.createStaffAccount(state, session, {
      firstName: 'Test',
      lastName: 'Agent',
      email: 'test.agent@decfast.demo',
      password: 'MotDePasse2026!',
      service: 'Service de test',
      role: 'agent',
    })
    expect(created.ok).toBe(true)

    const settings = service.updateSettings(state, session, { maxFileSizeMb: 8 })
    expect(settings.ok).toBe(true)
    expect(state.settings.maxFileSizeMb).toBe(8)

    const issued = state.issuedDocuments[0]
    const revoke = service.revokeIssuedDocument(state, session, issued.id, 'Erreur constatée dans le document')
    expect(revoke.ok).toBe(true)
    if (revoke.ok) expect(revoke.value.issuedDocument.revokedAt).toBeTruthy()
  })

  it('empêche un administrateur de se désactiver ou de retirer ses propres droits', () => {
    const state = seed()
    const login = service.signInStaff(state, 'admin@decfast.demo', STAFF_DEMO_PASSWORD, 1_000_000)
    if (!login.ok) throw new Error('Connexion administrateur impossible')
    const selfDeactivate = service.updateStaffAccount(state, state.session, 'adm-001', { isActive: false })
    const selfDemote = service.updateStaffAccount(state, state.session, 'adm-001', { role: 'agent' })
    expect(selfDeactivate.ok).toBe(false)
    expect(selfDemote.ok).toBe(false)
  })

  it('refuse toute action à un citoyen dans le back-office', () => {
    const state = seed()
    signInCitizen(state)
    const result = service.transitionRequest(state, state.session, 'req-005', { actionId: 'take_charge' })
    expect(result.ok).toBe(false)
    const view = service.visibleRequests(state, state.session)
    expect(view.every((request) => request.citizenId === 'cit-001')).toBe(true)
    expect(state.requests.find((request) => request.id === 'req-005')?.citizenId).toBe('cit-002')
    expect(service.canViewRequest(state, state.session, state.requests.find((request) => request.id === 'req-005')!)).toBe(false)
  })
})

describe('code OTP de démonstration', () => {
  it('utilise le code paramétré dans les réglages', () => {
    const state = seed()
    expect(state.settings.demoOtpCode).toBe(DEMO_OTP_CODE)
    state.settings.demoOtpCode = '246810'
    service.startCitizenOtp(state, CITIZEN_DEMO_NPIS[1], 1_000_000)
    const oldDefault = service.verifyCitizenOtp(state, CITIZEN_DEMO_NPIS[1], DEMO_OTP_CODE, 1_010_000)
    expect(oldDefault.ok).toBe(false)
    const custom = service.verifyCitizenOtp(state, CITIZEN_DEMO_NPIS[1], '246810', 1_010_000)
    expect(custom.ok).toBe(true)
  })
})
