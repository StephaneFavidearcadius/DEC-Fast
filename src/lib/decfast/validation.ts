import { z } from 'zod'

import type { AppSettings, DocumentType, FormField, RequiredDocumentDef } from './types'

export const NPI_REGEX = /^\d{13}$/
export const OTP_REGEX = /^\d{6}$/
export const YEAR_REGEX = /^(19|20)\d{2}$/

export const npiSchema = z
  .string()
  .trim()
  .regex(NPI_REGEX, 'Le NPI fictif doit contenir exactement 13 chiffres.')

export const otpCodeSchema = z
  .string()
  .trim()
  .regex(OTP_REGEX, 'Le code OTP contient 6 chiffres.')

export const citizenStartSchema = z.object({ npi: npiSchema })

export const citizenVerifySchema = z.object({
  npi: npiSchema,
  code: otpCodeSchema,
})

export const staffLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Adresse e-mail invalide.'),
  password: z.string().min(1, 'Saisissez votre mot de passe.'),
})

export const staffAccountInputSchema = z.object({
  firstName: z.string().trim().min(2, 'Le prénom contient au moins 2 caractères.').max(60),
  lastName: z.string().trim().min(2, 'Le nom contient au moins 2 caractères.').max(60),
  email: z.string().trim().toLowerCase().email('Adresse e-mail invalide.').max(120),
  password: z.string().min(8, 'Le mot de passe contient au moins 8 caractères.').max(120),
  service: z.string().trim().min(3, 'Indiquez le service de rattachement.').max(120),
  role: z.enum(['agent', 'admin']),
})

export const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png'] as const

export const formFieldSchema = z
  .object({
    key: z
      .string()
      .trim()
      .regex(/^[a-z][a-zA-Z0-9_]{1,39}$/, 'La clé technique commence par une minuscule (lettres, chiffres, _).'),
    label: z.string().trim().min(2, 'Le libellé du champ est requis.').max(80),
    type: z.enum(['text', 'date', 'year', 'select', 'textarea']),
    required: z.boolean(),
    placeholder: z.string().trim().max(120).optional(),
    help: z.string().trim().max(200).optional(),
    options: z.array(z.string().trim().min(1)).max(20).optional(),
  })
  .superRefine((field, ctx) => {
    if (field.type === 'select' && (!field.options || field.options.length < 1)) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Un champ liste doit proposer au moins une option.' })
    }
  })

export const requiredDocumentSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[a-z][a-z0-9_]{1,39}$/, 'Le code de la pièce commence par une minuscule (lettres, chiffres, _).'),
  label: z.string().trim().min(2, 'Le libellé de la pièce est requis.').max(100),
  description: z.string().trim().min(2, 'La description de la pièce est requise.').max(240),
  required: z.boolean(),
  accept: z.array(z.enum(ALLOWED_EXTENSIONS)).min(1, 'Choisissez au moins un format accepté.'),
})

export const documentTypeInputSchema = z
  .object({
    id: z.string().optional(),
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z][A-Z0-9_]{2,24}$/, 'Le code contient 3 à 25 caractères en majuscules (lettres, chiffres, _).'),
    name: z.string().trim().min(3, 'Le nom du document est requis.').max(90),
    shortName: z.string().trim().min(2, 'Le nom court est requis.').max(30),
    description: z.string().trim().min(10, 'La description contient au moins 10 caractères.').max(600),
    category: z.enum(['Diplôme', 'Attestation', 'Relevé']),
    icon: z.enum(['school', 'diploma', 'certificate', 'scroll']),
    isActive: z.boolean(),
    processingDays: z.coerce.number().int('Indiquez un nombre de jours entier.').min(1, 'Minimum 1 jour.').max(60, 'Maximum 60 jours.'),
    demoFee: z.coerce.number().min(0, 'Le montant indicatif ne peut pas être négatif.').max(100000),
    feeNote: z.string().trim().min(5, 'Précisez la mention sur les frais fictifs.').max(200),
    allowedRetrievalMethods: z
      .array(z.enum(['digital', 'physical_delivery', 'physical_pickup']))
      .min(1, 'Choisissez au moins un mode de récupération.'),
    conditions: z.array(z.string().trim().min(3)).min(1, 'Ajoutez au moins une condition de démonstration.').max(12),
    formFields: z.array(formFieldSchema).min(1, 'Ajoutez au moins un champ au formulaire.').max(20),
    requiredDocuments: z.array(requiredDocumentSchema).min(1, 'Ajoutez au moins une pièce requise.').max(12),
  })
  .superRefine((type, ctx) => {
    const keys = new Set<string>()
    type.formFields.forEach((field, index) => {
      if (keys.has(field.key)) {
        ctx.addIssue({ code: 'custom', path: ['formFields', index, 'key'], message: 'Clé de champ en double.' })
      }
      keys.add(field.key)
    })
    const codes = new Set<string>()
    type.requiredDocuments.forEach((doc, index) => {
      if (codes.has(doc.code)) {
        ctx.addIssue({ code: 'custom', path: ['requiredDocuments', index, 'code'], message: 'Code de pièce en double.' })
      }
      codes.add(doc.code)
    })
  })

export const settingsSchema = z.object({
  demoOtpCode: z.string().trim().regex(OTP_REGEX, 'Le code OTP de démonstration contient 6 chiffres.'),
  otpValidityMinutes: z.coerce.number().int('Nombre entier attendu.').min(1, 'Minimum 1 minute.').max(30, 'Maximum 30 minutes.'),
  maxFileSizeMb: z.coerce.number().int('Nombre entier attendu.').min(1, 'Minimum 1 Mo.').max(20, 'Maximum 20 Mo.'),
  allowedExtensions: z.array(z.enum(ALLOWED_EXTENSIONS)).min(1, 'Choisissez au moins une extension.'),
  referencePrefix: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2,6}$/, 'Le préfixe contient 2 à 6 lettres majuscules.'),
  demoNotice: z.string().trim().min(10, 'La mention de démonstration est requise.').max(160),
})

export const newFileSchema = z.object({
  requirementCode: z.string().trim().min(1).max(60),
  requirementLabel: z.string().trim().max(120).optional(),
  originalFilename: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().max(100),
  fileSize: z.number().int().positive().max(50 * 1024 * 1024),
})

export const createRequestSchema = z.object({
  documentTypeId: z.string().trim().min(1, 'Choisissez un type de document.'),
  retrievalMethod: z.enum(['digital', 'physical_delivery', 'physical_pickup']),
  submittedData: z.record(z.string(), z.string()),
  files: z.array(newFileSchema).min(1, 'Ajoutez au moins une pièce justificative.'),
})

export const commentSchema = z.object({
  body: z.string().trim().min(3, 'Le commentaire contient au moins 3 caractères.').max(1500, 'Commentaire trop long (1500 caractères maximum).'),
  visibility: z.enum(['citizen', 'internal']),
})

export const reasonSchema = z.string().trim().min(4, 'Un motif clair est obligatoire (4 caractères minimum).').max(800)

export const transitionInputSchema = z.object({
  actionId: z.enum([
    'take_charge',
    'request_info',
    'resume_review',
    'accept',
    'start_preparation',
    'make_available',
    'close',
    'reject',
  ]),
  comment: z.string().trim().max(1500, 'Commentaire trop long (1500 caractères maximum).').optional().default(''),
  commentVisibility: z.enum(['citizen', 'internal']).optional(),
})

export const documentReviewSchema = z.object({
  documentId: z.string().trim().min(1),
  status: z.enum(['received', 'verified', 'to_replace', 'non_compliant']),
  note: z.string().trim().max(400, 'Note trop longue (400 caractères maximum).').optional().default(''),
})

export type FieldErrors = Record<string, string>

export function zodFieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {}
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : '_form'
    if (!errors[key]) errors[key] = issue.message
  }
  return errors
}

export function firstErrorMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Données invalides.'
}

export type SubmittedDataErrors = FieldErrors

/**
 * Valide les données saisies par le citoyen contre le schéma du type de document.
 * Retourne les données nettoyées (champs inconnus ignorés) et les erreurs par champ.
 */
export function validateSubmittedData(
  fields: FormField[],
  input: Record<string, string>,
  now: Date = new Date(),
): { data: Record<string, string>; errors: SubmittedDataErrors } {
  const errors: SubmittedDataErrors = {}
  const data: Record<string, string> = {}
  const currentYear = now.getFullYear()

  for (const field of fields) {
    const raw = typeof input[field.key] === 'string' ? input[field.key].trim() : ''
    if (!raw) {
      if (field.required) errors[field.key] = `${field.label} est obligatoire.`
      continue
    }

    if (field.type === 'textarea') {
      if (raw.length > 600) errors[field.key] = `${field.label} ne doit pas dépasser 600 caractères.`
    } else if (field.type === 'select') {
      if (!field.options?.includes(raw)) errors[field.key] = `Choisissez une valeur proposée pour ${field.label.toLowerCase()}.`
    } else if (field.type === 'date') {
      const date = new Date(`${raw}T00:00:00`)
      if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(date.getTime())) {
        errors[field.key] = `${field.label} n’est pas une date valide.`
      } else if (date.getTime() > now.getTime()) {
        errors[field.key] = `${field.label} ne peut pas être dans le futur.`
      } else if (date.getUTCFullYear() < 1900) {
        errors[field.key] = `${field.label} est antérieure à 1900.`
      }
    } else if (field.type === 'year') {
      if (!YEAR_REGEX.test(raw)) {
        errors[field.key] = `${field.label} doit être une année à 4 chiffres.`
      } else {
        const year = Number(raw)
        if (year < 1960 || year > currentYear) {
          errors[field.key] = `${field.label} doit être comprise entre 1960 et ${currentYear}.`
        }
      }
    } else if (raw.length > 200) {
      errors[field.key] = `${field.label} ne doit pas dépasser 200 caractères.`
    }

    if (!errors[field.key]) data[field.key] = raw
  }

  return { data, errors }
}

export function validateFilesForType(
  type: Pick<DocumentType, 'requiredDocuments'>,
  files: { requirementCode: string; originalFilename: string; fileSize: number }[],
  settings: Pick<AppSettings, 'allowedExtensions' | 'maxFileSizeMb'>,
): FieldErrors {
  const errors: FieldErrors = {}
  const maxBytes = settings.maxFileSizeMb * 1024 * 1024

  if (files.length === 0) {
    errors.files = 'Ajoutez toutes les pièces justificatives obligatoires.'
  }

  const providedByCode = new Map<string, number>()
  for (const file of files) {
    providedByCode.set(file.requirementCode, (providedByCode.get(file.requirementCode) ?? 0) + 1)
    const requirement: RequiredDocumentDef | undefined = type.requiredDocuments.find((item) => item.code === file.requirementCode)
    if (!requirement) {
      errors.files = 'Une pièce ne correspond à aucune pièce attendue pour ce type de document.'
      continue
    }
    const ext = file.originalFilename.includes('.') ? file.originalFilename.split('.').pop()!.toLowerCase() : ''
    if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number]) || !settings.allowedExtensions.includes(ext)) {
      errors[`files.${file.requirementCode}`] = `Format non autorisé pour « ${requirement.label} ». Formats acceptés : ${requirement.accept.join(', ')}.`
    } else if (!requirement.accept.includes(ext)) {
      errors[`files.${file.requirementCode}`] = `Le format .${ext} n’est pas accepté pour « ${requirement.label} ».`
    }
    if (file.fileSize <= 0) {
      errors[`files.${file.requirementCode}`] = 'Le fichier semble vide.'
    } else if (file.fileSize > maxBytes) {
      errors[`files.${file.requirementCode}`] = `Fichier trop volumineux : ${settings.maxFileSizeMb} Mo maximum.`
    }
  }

  for (const requirement of type.requiredDocuments) {
    const count = providedByCode.get(requirement.code) ?? 0
    if (requirement.required && count === 0) {
      errors[`files.${requirement.code}`] = `La pièce « ${requirement.label} » est obligatoire.`
    }
    if (count > 1) {
      errors[`files.${requirement.code}`] = `Une seule pièce est attendue pour « ${requirement.label} ».`
    }
  }

  return errors
}
