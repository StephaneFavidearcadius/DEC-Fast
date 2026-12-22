import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const replace = vi.fn()
const push = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push, refresh: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/connexion',
}))

import { AppProvider } from '@/components/providers/AppProvider'

import { CitizenAuthView } from '../CitizenAuthView'
import { StaffAuthView } from '../StaffAuthView'

function renderWithProvider(node: ReactNode) {
  return render(<AppProvider>{node}</AppProvider>)
}

async function findErrorBanner(text: string | RegExp) {
  return await waitFor(
    () => {
      const banners = screen
        .getAllByRole('alert')
        .filter((element) => !element.hasAttribute('data-ui-sdk-announcer'))
      const found = banners.find((element) => {
        const content = element.textContent ?? ''
        return typeof text === 'string' ? content.includes(text) : text.test(content)
      })
      if (!found) throw new Error(`Alerte introuvable : ${String(text)}`)
      return found
    },
    { timeout: 4000 },
  )
}

beforeEach(() => {
  replace.mockReset()
  push.mockReset()
})

describe('connexion citoyen (NPI fictif + OTP de test)', () => {
  it('refuse un NPI incomplet avec un message explicite', async () => {
    const user = userEvent.setup()
    renderWithProvider(<CitizenAuthView />)

    await user.click(screen.getByRole('button', { name: /Recevoir le code OTP de test/ }))
    expect(await findErrorBanner(/13 chiffres/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Identifiez-vous avec un NPI fictif/ })).toBeInTheDocument()
  })

  it('parcourt le parcours NPI puis OTP et redirige vers l’espace citoyen', async () => {
    const user = userEvent.setup()
    renderWithProvider(<CitizenAuthView />)

    await user.click(await screen.findByRole('button', { name: /9900000000001/ }))
    await user.click(screen.getByRole('button', { name: /Recevoir le code OTP de test/ }))

    expect(await screen.findByRole('heading', { name: /Saisissez le code OTP de test/ }, { timeout: 3000 })).toBeInTheDocument()
    expect(screen.getAllByText('135790').length).toBeGreaterThan(0)

    await user.type(screen.getByPlaceholderText('••••••'), '135790')
    await user.click(screen.getByRole('button', { name: /Se connecter/ }))

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/citoyen'), { timeout: 4000 })
    const stored = window.localStorage.getItem('decfast-state-v1')
    expect(stored).toContain('"role":"citizen"')
    expect(stored).toContain('"userId":"cit-001"')
  })

  it('affiche un message neutre pour un code OTP erroné', async () => {
    const user = userEvent.setup()
    renderWithProvider(<CitizenAuthView />)

    await user.click(await screen.findByRole('button', { name: /9900000000001/ }))
    await user.click(screen.getByRole('button', { name: /Recevoir le code OTP de test/ }))
    await screen.findByRole('heading', { name: /Saisissez le code OTP de test/ }, { timeout: 3000 })

    await user.type(screen.getByPlaceholderText('••••••'), '000000')
    await user.click(screen.getByRole('button', { name: /Se connecter/ }))

    expect(await findErrorBanner('Code invalide ou expiré. Demandez un nouveau code.')).toBeInTheDocument()
    expect(replace).not.toHaveBeenCalled()
  })
})

describe('connexion au back-office', () => {
  it('remplit le compte agent de démonstration et redirige vers le back-office', async () => {
    const user = userEvent.setup()
    renderWithProvider(<StaffAuthView />)

    await screen.findByRole('heading', { name: 'Connexion au back-office' })
    const fillButtons = screen.getAllByRole('button', { name: /Utiliser/ })
    await user.click(fillButtons[0])
    expect(screen.getByPlaceholderText('agent@decfast.demo')).toHaveValue('agent@decfast.demo')

    await user.click(screen.getByRole('button', { name: /Se connecter/ }))
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/admin'), { timeout: 4000 })
    const stored = window.localStorage.getItem('decfast-state-v1')
    expect(stored).toContain('"email":"agent@decfast.demo"')
    expect(stored).toContain('"userId":"agt-001"')
  })

  it('refuse un mot de passe incorrect sans révéler si le compte existe', async () => {
    const user = userEvent.setup()
    renderWithProvider(<StaffAuthView />)

    await user.type(await screen.findByPlaceholderText('agent@decfast.demo'), 'inconnu@decfast.demo')
    await user.type(screen.getByPlaceholderText('Mot de passe de démonstration'), 'mauvais')
    await user.click(screen.getByRole('button', { name: /Se connecter/ }))

    expect(await findErrorBanner('Identifiants incorrects.')).toBeInTheDocument()
    expect(replace).not.toHaveBeenCalled()
  })

  it('signale les champs vides côté formulaire', async () => {
    const user = userEvent.setup()
    renderWithProvider(<StaffAuthView />)

    await user.click(await screen.findByRole('button', { name: /Se connecter/ }))
    expect(await findErrorBanner(/Adresse e-mail invalide|Saisissez votre mot de passe/)).toBeInTheDocument()
  })
})
