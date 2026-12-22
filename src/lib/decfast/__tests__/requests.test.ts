import { describe, expect, it } from 'vitest'

import { CITIZEN_DEMO_NPIS, createSeedState } from '../seed'
import * as service from '../service'
import type { AppState, Session } from '../types'

const NOW = new Date('2026-06-15T10:00:00.000Z')

function seed(): AppState {
  return createSeedState(NOW)
}

function signInCitizen(state: AppState, npi: string, now = 1_000_000): Session {
  service.startCitizenOtp(state, npi, now)
  const verified = service.verifyCitizenOtp(state, npi, state.settings.demoOtpCode, now + 30_000)
  if (!verified.ok) throw new Error('Connexion citoyen impossible')
  return verified.value.session
}

function bepcInput(overrides: Record<string, unknown> = {}) {
  return {
    documentTypeId: 'dt-bepc',
    retrievalMethod: 'digital',
    submittedData: {
      lastName: 'TEST',
      firstNames: 'Citoyen Fictif',
      birthDate: '2009-04-12',
      birthPlace: 'Parakou',
      examYear: '2024',
      school: 'CEG fictif de Parakou',
      mention: 'Bien',
      notes: '',
    },
    files: [
      { requirementCode: 'piece_identite', originalFilename: 'identite.pdf', mimeType: 'application/pdf', fileSize: 120_000 },
      { requirementCode: 'attestation_cep', originalFilename: 'attestation.pdf', mimeType: 'application/pdf', fileSize: 90_000 },
      { requirementCode: 'certificat_scolarite', originalFilename: 'certificat.jpg', mimeType: 'image/jpeg', fileSize: 80_000 },
    ],
    ...overrides,
  }
}

describe('dépôt d’une demande citoyen', () => {
  it('exige une session citoyen active', () => {
    const state = seed()
    const result = service.createRequest(state, null, bepcInput(), NOW)
    expect(result.ok).toBe(false)
    const staffOk = service.signInStaff(state, 'agent@decfast.demo', 'DecFast2026!')
    if (!staffOk.ok) throw new Error('Connexion agent impossible')
    const asStaff = service.createRequest(state, state.session, bepcInput(), NOW)
    expect(asStaff.ok).toBe(false)
  })

  it('refuse un type de document inactif', () => {
    const state = seed()
    const session = signInCitizen(state, CITIZEN_DEMO_NPIS[0])
    const type = state.documentTypes.find((item) => item.id === 'dt-bepc')!
    type.isActive = false
    const result = service.createRequest(state, session, bepcInput(), NOW)
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.fieldErrors?.documentTypeId).toBeDefined()
  })

  it('refuse un mode de récupération non opérationnel dans le MVP', () => {
    const state = seed()
    const session = signInCitizen(state, CITIZEN_DEMO_NPIS[0])
    const result = service.createRequest(state, session, bepcInput({ retrievalMethod: 'physical_pickup' }), NOW)
    expect(result.ok).toBe(false)
  })

  it('signale les champs obligatoires manquants ou invalides', () => {
    const state = seed()
    const session = signInCitizen(state, CITIZEN_DEMO_NPIS[0])
    const result = service.createRequest(
      state,
      session,
      bepcInput({
        submittedData: {
          lastName: '',
          firstNames: 'Citoyen Fictif',
          birthDate: '2099-01-01',
          birthPlace: 'Parakou',
          examYear: '1800',
          school: 'CEG fictif',
          mention: 'Mention inexistante',
        },
      }),
      NOW,
    )
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.fieldErrors?.lastName).toBeDefined()
      expect(result.fieldErrors?.birthDate).toBeDefined()
      expect(result.fieldErrors?.examYear).toBeDefined()
      expect(result.fieldErrors?.mention).toBeDefined()
      expect(result.fieldErrors?.firstNames).toBeUndefined()
    }
  })

  it('refuse des pièces manquantes, trop volumineuses ou dans un format non accepté', () => {
    const state = seed()
    const session = signInCitizen(state, CITIZEN_DEMO_NPIS[0])

    const missing = service.createRequest(
      state,
      session,
      bepcInput({ files: [bepcInput().files[0]] }),
      NOW,
    )
    expect(missing.ok).toBe(false)
    if (!missing.ok) {
      const keys = Object.keys(missing.fieldErrors ?? {})
      expect(keys.some((key) => key.startsWith('files.'))).toBe(true)
      expect(missing.fieldErrors?.['files.attestation_cep']).toBeDefined()
    }

    const tooBig = service.createRequest(
      state,
      session,
      bepcInput({
        files: bepcInput().files.map((file, index) =>
          index === 0 ? { ...file, fileSize: 6 * 1024 * 1024 } : file,
        ),
      }),
      NOW,
    )
    expect(tooBig.ok).toBe(false)
    if (!tooBig.ok) expect(tooBig.fieldErrors?.['files.piece_identite']).toMatch(/volumineux/i)

    const wrongFormat = service.createRequest(
      state,
      session,
      bepcInput({
        files: bepcInput().files.map((file, index) =>
          index === 0 ? { ...file, originalFilename: 'identite.docx' } : file,
        ),
      }),
      NOW,
    )
    expect(wrongFormat.ok).toBe(false)
    if (!wrongFormat.ok) expect(wrongFormat.fieldErrors?.['files.piece_identite']).toMatch(/Format/i)
  })

  it('crée une demande soumise avec référence, historique, notification et audit', () => {
    const state = seed()
    const session = signInCitizen(state, CITIZEN_DEMO_NPIS[0])
    const before = state.requests.length
    const result = service.createRequest(state, session, bepcInput(), NOW)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const request = result.value.request
    expect(state.requests).toHaveLength(before + 1)
    expect(request.reference).toMatch(/^DEC-2026-[A-Z0-9]{6}$/)
    expect(request.status).toBe('submitted')
    expect(request.citizenId).toBe('cit-001')
    expect(request.retrievalMethod).toBe('digital')
    expect(request.documents).toHaveLength(3)
    expect(request.documents.every((document) => document.status === 'received')).toBe(true)
    expect(request.documents.find((document) => document.requirementCode === 'certificat_scolarite')?.mimeType).toBe('image/jpeg')
    expect(request.history).toHaveLength(1)
    expect(request.history[0].toStatus).toBe('submitted')
    expect(state.notifications[0].type).toBe('request_submitted')
    expect(state.notifications[0].requestId).toBe(request.id)
    expect(state.auditLogs[0].action).toBe('request.created')
    expect(state.auditLogs[0].actorRole).toBe('citizen')
  })

  it('ne laisse pas un citoyen consulter la demande d’un autre citoyen', () => {
    const state = seed()
    const session = signInCitizen(state, CITIZEN_DEMO_NPIS[0])
    const visible = service.visibleRequests(state, session)
    expect(visible.length).toBeGreaterThan(0)
    expect(visible.every((request) => request.citizenId === 'cit-001')).toBe(true)
    const other = state.requests.find((request) => request.id === 'req-005')!
    expect(service.canViewRequest(state, session, other)).toBe(false)
  })
})

describe('ajout ou remplacement de pièces par le citoyen', () => {
  it('remplace la pièce existante pour un emplacement donné', () => {
    const state = seed()
    const session = signInCitizen(state, CITIZEN_DEMO_NPIS[0])
    const created = service.createRequest(state, session, bepcInput(), NOW)
    if (!created.ok) throw new Error('Création impossible')
    const requestId = created.value.request.id

    const result = service.addRequestFiles(
      state,
      session,
      requestId,
      [
        {
          requirementCode: 'certificat_scolarite',
          requirementLabel: 'Certificat de scolarité (fictif)',
          originalFilename: 'certificat-corrige.png',
          mimeType: 'image/png',
          fileSize: 95_000,
        },
      ],
      new Date('2026-06-15T11:00:00.000Z'),
    )
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const request = state.requests.find((item) => item.id === requestId)!
    expect(request.documents).toHaveLength(3)
    const replaced = request.documents.find((document) => document.requirementCode === 'certificat_scolarite')!
    expect(replaced.originalFilename).toBe('certificat-corrige.png')
    expect(replaced.mimeType).toBe('image/png')
    expect(replaced.status).toBe('received')
    expect(state.auditLogs[0].action).toBe('request.document_added')
  })

  it('refuse l’ajout sur la demande d’un autre citoyen ou à un statut non modifiable', () => {
    const state = seed()
    const sessionAwa = signInCitizen(state, CITIZEN_DEMO_NPIS[0])
    const file = {
      requirementCode: 'piece_identite',
      originalFilename: 'nouvelle-piece.pdf',
      mimeType: 'application/pdf',
      fileSize: 42_000,
    }
    const notOwner = service.addRequestFiles(state, sessionAwa, 'req-005', [file], NOW)
    expect(notOwner.ok).toBe(false)

    const sessionKossi = signInCitizen(state, CITIZEN_DEMO_NPIS[1], 5_000_000)
    const completed = service.addRequestFiles(state, sessionKossi, 'req-008', [file], NOW)
    expect(completed.ok).toBe(false)
    if (!completed.ok) expect(completed.error).toMatch(/n’accepte plus/i)
  })
})

describe('page publique de vérification', () => {
  it('retourne un résultat valide sans aucune donnée personnelle', () => {
    const state = seed()
    const issued = state.issuedDocuments.find((document) => document.requestId === 'req-001')!
    const outcome = service.buildVerificationOutcome(state, issued.verificationToken)
    expect(outcome.status).toBe('valid')
    expect(outcome.documentReference).toBe(issued.documentReference)
    expect(outcome.demoNotice).toBe(state.settings.demoNotice)
    const serialized = JSON.stringify(outcome)
    expect(serialized).not.toContain('KOFFI')
    expect(serialized).not.toContain('Awa')
    expect(serialized).not.toContain(CITIZEN_DEMO_NPIS[0])
    expect(serialized).not.toContain('2009-04-12')
    expect(Object.keys(outcome).sort()).toEqual(
      ['demoNotice', 'documentReference', 'documentTypeCategory', 'documentTypeName', 'issuedAt', 'requestReference', 'revokedAt', 'status'].sort(),
    )
  })

  it('retourne introuvable pour un jeton vide ou inconnu', () => {
    const state = seed()
    expect(service.buildVerificationOutcome(state, '').status).toBe('not_found')
    expect(service.buildVerificationOutcome(state, 'jeton-inexistant').status).toBe('not_found')
  })

  it('retrouve un document émis par sa référence ou son jeton', () => {
    const state = seed()
    const issued = state.issuedDocuments[0]
    expect(service.findIssuedDocumentByReference(state, issued.documentReference.toLowerCase())?.id).toBe(issued.id)
    expect(service.findIssuedDocumentByReference(state, issued.verificationToken)?.id).toBe(issued.id)
    expect(service.findIssuedDocumentByReference(state, '   ')).toBeUndefined()
  })
})
