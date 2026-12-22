import { describe, expect, it } from 'vitest'

import { DEFAULT_DOCUMENT_TYPES, DEMO_SETTINGS } from '../seed'
import {
  documentTypeInputSchema,
  settingsSchema,
  staffAccountInputSchema,
  validateSubmittedData,
  validateFilesForType,
  zodFieldErrors,
} from '../validation'

const NOW = new Date('2026-06-15T10:00:00.000Z')

describe('validation des paramètres de démonstration', () => {
  it('accepte les réglages par défaut', () => {
    expect(settingsSchema.safeParse(DEMO_SETTINGS).success).toBe(true)
  })

  it('refuse un code OTP non numérique et des bornes hors limites', () => {
    const parsed = settingsSchema.safeParse({
      ...DEMO_SETTINGS,
      demoOtpCode: 'abc123',
      otpValidityMinutes: 0,
      maxFileSizeMb: 50,
      referencePrefix: 'x',
    })
    expect(parsed.success).toBe(false)
    if (!parsed.success) {
      const errors = zodFieldErrors(parsed.error)
      expect(errors.demoOtpCode).toBeDefined()
      expect(errors.otpValidityMinutes).toBeDefined()
      expect(errors.maxFileSizeMb).toBeDefined()
      expect(errors.referencePrefix).toBeDefined()
    }
  })

  it('met le préfixe de référence en majuscules', () => {
    const parsed = settingsSchema.safeParse({ ...DEMO_SETTINGS, referencePrefix: 'dec' })
    expect(parsed.success).toBe(true)
    if (parsed.success) expect(parsed.data.referencePrefix).toBe('DEC')
  })

  it('refuse un compte agent avec un mot de passe trop court ou un e-mail invalide', () => {
    const parsed = staffAccountInputSchema.safeParse({
      firstName: 'A',
      lastName: 'B',
      email: 'pas-un-email',
      password: 'court',
      service: 'x',
      role: 'agent',
    })
    expect(parsed.success).toBe(false)
    if (!parsed.success) {
      const errors = zodFieldErrors(parsed.error)
      expect(Object.keys(errors).sort()).toEqual(
        ['email', 'firstName', 'lastName', 'password', 'service'].sort(),
      )
    }
  })
})

describe('validation des types de documents', () => {
  const base = DEFAULT_DOCUMENT_TYPES[1]

  it('accepte un type de document valide', () => {
    const parsed = documentTypeInputSchema.safeParse(base)
    expect(parsed.success).toBe(true)
  })

  it('refuse les clés de champs et les codes de pièces en double', () => {
    const parsed = documentTypeInputSchema.safeParse({
      ...base,
      formFields: [base.formFields[0], { ...base.formFields[0], label: 'Doublon' }],
      requiredDocuments: [
        base.requiredDocuments[0],
        { ...base.requiredDocuments[0], label: 'Doublon' },
      ],
    })
    expect(parsed.success).toBe(false)
    if (!parsed.success) {
      const messages = parsed.error.issues.map((issue) => issue.message)
      expect(messages).toContain('Clé de champ en double.')
      expect(messages).toContain('Code de pièce en double.')
    }
  })

  it('exige au moins une option pour un champ liste', () => {
    const parsed = documentTypeInputSchema.safeParse({
      ...base,
      formFields: [{ ...base.formFields[0], type: 'select', options: [] }],
    })
    expect(parsed.success).toBe(false)
    if (!parsed.success) {
      expect(parsed.error.issues.some((issue) => issue.message.includes('au moins une option'))).toBe(true)
    }
  })

  it('refuse un code de document trop court ou avec des caractères interdits', () => {
    expect(documentTypeInputSchema.safeParse({ ...base, code: 'AB' }).success).toBe(false)
    expect(documentTypeInputSchema.safeParse({ ...base, code: 'BEPC-2026' }).success).toBe(false)
    const lower = documentTypeInputSchema.safeParse({ ...base, code: 'bepc' })
    expect(lower.success).toBe(true)
    if (lower.success) expect(lower.data.code).toBe('BEPC')
  })
})

describe('validation des données saisies par le citoyen', () => {
  const fields = DEFAULT_DOCUMENT_TYPES[1].formFields

  it('ignore les champs inconnus et nettoie les valeurs', () => {
    const result = validateSubmittedData(
      fields,
      {
        lastName: '  KOFFI  ',
        firstNames: ' Awa ',
        birthDate: '2008-03-14',
        birthPlace: ' Cotonou ',
        examYear: '2024',
        school: ' CEG fictif ',
        mention: 'Bien',
        notes: '   ',
        champInconnu: 'à ignorer',
      },
      NOW,
    )
    expect(result.errors).toEqual({})
    expect(result.data.lastName).toBe('KOFFI')
    expect(result.data.notes).toBeUndefined()
    expect(result.data.champInconnu).toBeUndefined()
  })

  it('signale les champs obligatoires vides et les formats invalides', () => {
    const result = validateSubmittedData(
      fields,
      {
        lastName: '',
        firstNames: 'Awa',
        birthDate: '2099-01-01',
        birthPlace: 'Cotonou',
        examYear: '24',
        school: 'CEG fictif',
        mention: 'Mention inventée',
      },
      NOW,
    )
    expect(result.errors.lastName).toBeDefined()
    expect(result.errors.birthDate).toMatch(/futur/i)
    expect(result.errors.examYear).toMatch(/4 chiffres/i)
    expect(result.errors.mention).toMatch(/valeur proposée/i)
    expect(result.errors.firstNames).toBeUndefined()
  })

  it('accepte une date de naissance passée et refuse une année antérieure à 1960', () => {
    const result = validateSubmittedData(
      fields,
      {
        lastName: 'KOFFI',
        firstNames: 'Awa',
        birthDate: '1990-12-31',
        birthPlace: 'Cotonou',
        examYear: '1959',
        school: 'CEG fictif',
        mention: 'Passable',
      },
      NOW,
    )
    expect(result.errors.birthDate).toBeUndefined()
    expect(result.errors.examYear).toMatch(/1960/)
  })
})

describe('validation des pièces justificatives', () => {
  const type = DEFAULT_DOCUMENT_TYPES[1]

  it('signale une liste vide', () => {
    expect(validateFilesForType(type, [], DEMO_SETTINGS).files).toBeDefined()
  })

  it('refuse un code de pièce inconnu et les doublons', () => {
    const unknown = validateFilesForType(
      type,
      [{ requirementCode: 'inconnue', originalFilename: 'piece.pdf', fileSize: 1000 }],
      DEMO_SETTINGS,
    )
    expect(unknown.files).toBeDefined()
    expect(unknown['files.piece_identite']).toBeDefined()

    const duplicate = validateFilesForType(
      type,
      [
        { requirementCode: 'piece_identite', originalFilename: 'a.pdf', fileSize: 1000 },
        { requirementCode: 'piece_identite', originalFilename: 'b.pdf', fileSize: 1000 },
        { requirementCode: 'attestation_cep', originalFilename: 'c.pdf', fileSize: 1000 },
        { requirementCode: 'certificat_scolarite', originalFilename: 'd.jpg', fileSize: 1000 },
      ],
      DEMO_SETTINGS,
    )
    expect(duplicate['files.piece_identite']).toMatch(/Une seule pièce/i)
    expect(duplicate['files.attestation_cep']).toBeUndefined()
  })

  it('respecte les formats propres à chaque pièce et la taille maximale', () => {
    const errors = validateFilesForType(
      {
        requiredDocuments: [
          ...type.requiredDocuments,
          {
            code: 'photo_identite',
            label: 'Photo d’identité fictive',
            description: 'Photographie fictive.',
            required: true,
            accept: ['jpg', 'jpeg', 'png'],
          },
        ],
      },
      [
        { requirementCode: 'piece_identite', originalFilename: 'identite.pdf', fileSize: 1_000 },
        { requirementCode: 'attestation_cep', originalFilename: 'attestation.pdf', fileSize: 6 * 1024 * 1024 },
        { requirementCode: 'certificat_scolarite', originalFilename: 'certificat.jpg', fileSize: 1_000 },
        { requirementCode: 'photo_identite', originalFilename: 'photo.pdf', fileSize: 1_000 },
      ],
      DEMO_SETTINGS,
    )
    expect(errors['files.attestation_cep']).toMatch(/volumineux/i)
    expect(errors['files.photo_identite']).toMatch(/pas accepté/i)
    expect(errors['files.piece_identite']).toBeUndefined()
    expect(errors['files.certificat_scolarite']).toBeUndefined()
  })
})
