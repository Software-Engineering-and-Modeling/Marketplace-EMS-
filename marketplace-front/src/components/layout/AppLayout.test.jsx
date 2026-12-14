import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { loadSession } from '@/features/auth/session'
import { loggedSession } from '@/test/fixtures'
import { renderApp } from '@/test/render'
import { AppLayout } from './AppLayout'

const routes = [{ path: '/', element: <AppLayout /> }]

describe('AppLayout', () => {
  it('visitante vê links para entrar e criar conta', () => {
    renderApp({ routes })
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', '/cadastro')
  })

  it('usuário logado vê o nome, o link de anunciar e pode sair', async () => {
    renderApp({ routes, session: loggedSession() })
    expect(screen.getByTestId('current-user')).toHaveTextContent('Ana Souza')
    expect(screen.getByRole('link', { name: 'Anunciar produto' })).toHaveAttribute(
      'href',
      '/produtos/novo',
    )

    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))

    expect(screen.getByRole('link', { name: 'Entrar' })).toBeInTheDocument()
    expect(loadSession()).toBeNull()
  })
})
