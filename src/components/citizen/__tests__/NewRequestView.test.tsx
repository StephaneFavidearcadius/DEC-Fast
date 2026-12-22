import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const push = vi.fn()
const replace = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace, refresh: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/citoyen/demandes/nouvelle',
}))

import { AppProvider } from '@/components/providers/AppProvider'
import { CITIZEN_DRAFT_KEY, STATE_STORAGE_KEY, createSeedState } from '@/lib/decfast/seed'

import { NewRequestView } from '../NewRequestView'

function seedCitizenSession() {
  const state = createSeedState(new Date('2026-06-15T10:00:00.000Z'))
  state.session = { userId: 'cit-001', role: 'citizen', signedInAt: '2026-06-15T09:00:00.000Z' }
  window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state))
  return state
}

beforeEach(() => {
  push.mockReset()
  replace.mockReset()
})

describe('parcours de dépôt d’une demande citoyen', () => {
  it('valide chaque étape, exige les pièces obligatoires puis soumet la demande', async () => {
    const user = userEvent.setup()
    seedCitizenSession()
    render(
      <AppProvider>
        <NewRequestView />
      </AppProvider>,
    )

    expect(await screen.findByRole('heading', { name: 'Déposer une demande de document fictif' })).toBeInTheDocument()

    // Étape 1 : sans type choisi, la validation bloque.
    await user.click(screen.getByRole('button', { name: /Continuer/ }))
    expect(await screen.findByText('Choisissez un type de document pour continuer.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Diplôme du BEPC/ }))
    await user.click(screen.getByRole('button', { name: /Continuer/ }))
    expect(await screen.findByRole('heading', { name: /2\. Informations pour « BEPC »/ })).toBeInTheDocument()

    // Étape 2 : champs obligatoires.
    await user.click(screen.getByRole('button', { name: /Continuer/ }))
    expect(await screen.findByText(/Corrigez \d+ champs? avant de continuer/)).toBeInTheDocument()
    expect(screen.getAllByText(/est obligatoire\./).length).toBeGreaterThan(0)

    await user.type(screen.getByPlaceholderText('Ex. ADJOVI'), 'TEST')
    await user.type(screen.getByPlaceholderText('Ex. Kossi Émile'), 'Citoyen Fictif')
    fireEvent.input(document.getElementById('field-birthDate') as HTMLInputElement, { target: { value: '2009-04-12' } })
    await user.type(screen.getByPlaceholderText('Ex. Parakou'), 'Parakou')
    await user.type(screen.getByPlaceholderText('Ex. 2024'), '2024')
    await user.type(screen.getByPlaceholderText('Ex. CEG fictif de Parakou'), 'CEG fictif de Parakou')
    await user.click(screen.getByRole('button', { name: /Continuer/ }))

    // Étape 3 : pièces obligatoires.
    expect(await screen.findByRole('heading', { name: /3\. Mode de récupération et pièces/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Continuer/ }))
    expect(await screen.findByText('Vérifiez les pièces justificatives signalées.')).toBeInTheDocument()
    expect(screen.getAllByText(/est obligatoire\./).length).toBeGreaterThanOrEqual(3)

    const upload = async (label: string, filename: string) => {
      const input = screen.getByLabelText(`Fichier pour ${label}`)
      await user.upload(input, new File(['contenu fictif'], filename, { type: 'application/pdf' }))
    }
    await upload('Pièce d’identité fictive', 'identite.pdf')
    await upload('Attestation de réussite au CEP (fictive)', 'attestation.pdf')
    await upload('Certificat de scolarité (fictif)', 'certificat.pdf')
    await user.click(screen.getByRole('button', { name: /Continuer/ }))

    // Étape 4 : relecture puis soumission.
    expect(await screen.findByRole('heading', { name: /4\. Vérifiez avant de soumettre/ })).toBeInTheDocument()
    expect(screen.getAllByText(/3 \/ 3/).length).toBe(1)

    await user.click(screen.getByRole('button', { name: /Soumettre la demande/ }))
    await waitFor(() => expect(push).toHaveBeenCalled(), { timeout: 4000 })
    const destination = push.mock.calls[0][0] as string
    expect(destination).toMatch(/^\/citoyen\/demandes\/req-/)

    const stored = JSON.parse(window.localStorage.getItem(STATE_STORAGE_KEY) ?? '{}') as {
      requests: { id: string; status: string; reference: string; submittedData: Record<string, string> }[]
    }
    const created = stored.requests.find((request) => destination.endsWith(request.id))
    expect(created).toBeDefined()
    expect(created?.status).toBe('submitted')
    expect(created?.reference).toMatch(/^DEC-2026-/)
    expect(created?.submittedData.lastName).toBe('TEST')
    expect(window.localStorage.getItem(CITIZEN_DRAFT_KEY)).toBeNull()
  }, 20000)

  it('refuse un fichier dans un format non accepté pour la pièce', async () => {
    const user = userEvent.setup({ applyAccept: false })
    seedCitizenSession()
    render(
      <AppProvider>
        <NewRequestView />
      </AppProvider>,
    )

    await screen.findByRole('heading', { name: 'Déposer une demande de document fictif' })
    await user.click(screen.getByRole('button', { name: /Diplôme du BEPC/ }))
    await user.click(screen.getByRole('button', { name: /Continuer/ }))
    await screen.findByRole('heading', { name: /2\. Informations pour « BEPC »/ })
    await user.type(screen.getByPlaceholderText('Ex. ADJOVI'), 'TEST')
    await user.type(screen.getByPlaceholderText('Ex. Kossi Émile'), 'Citoyen Fictif')
    fireEvent.input(document.getElementById('field-birthDate') as HTMLInputElement, { target: { value: '2009-04-12' } })
    await user.type(screen.getByPlaceholderText('Ex. Parakou'), 'Parakou')
    await user.type(screen.getByPlaceholderText('Ex. 2024'), '2024')
    await user.type(screen.getByPlaceholderText('Ex. CEG fictif de Parakou'), 'CEG fictif de Parakou')
    await user.click(screen.getByRole('button', { name: /Continuer/ }))

    await screen.findByRole('heading', { name: /3\. Mode de récupération et pièces/ })
    const input = screen.getByLabelText('Fichier pour Pièce d’identité fictive')
    await user.upload(input, new File(['contenu'], 'identite.docx', { type: 'application/msword' }))
    expect(await screen.findByText(/Format non autorisé/)).toBeInTheDocument()
  }, 15000)
})
