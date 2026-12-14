import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { authApi } from '@/features/auth/api'
import { RequireAuth } from '@/features/auth/components/RequireAuth'
import { loadSession } from '@/features/auth/session'
import { HttpError } from '@/lib/http'
import { loggedSession } from '@/test/fixtures'
import { renderApp } from '@/test/render'
import { LoginPage } from './LoginPage'

const routes = [
  { path: '/login', element: <LoginPage /> },
  {
    path: '/produtos/novo',
    element: (
      <RequireAuth>
        <p>Área protegida</p>
      </RequireAuth>
    ),
  },
  { path: '/', element: <p>Início</p> },
]

describe('LoginPage', () => {
  it('rota protegida manda para o login e, após entrar, volta para onde estava', async () => {
    const session = loggedSession()
    const login = vi.spyOn(authApi, 'login').mockResolvedValue(session)
    renderApp({ routes, initialEntries: ['/produtos/novo'] })

    expect(await screen.findByTestId('location')).toHaveTextContent('/login')

    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
    await userEvent.type(screen.getByLabelText('Senha'), '123456')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(login).toHaveBeenCalledWith({ email: 'ana@exemplo.com', senha: '123456' })
    expect(await screen.findByText('Área protegida')).toBeInTheDocument()
    expect(loadSession()).toEqual(session)
  })

  it('mostra o erro do back e reabilita o botão', async () => {
    vi.spyOn(authApi, 'login').mockRejectedValue(
      new HttpError(401, { mensagem: 'Email ou senha inválidos' }),
    )
    renderApp({ routes, initialEntries: ['/login'] })

    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@exemplo.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'errada')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou senha inválidos')
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeEnabled()
  })
})
