import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { authApi } from '@/features/auth/api'
import { HttpError } from '@/lib/http'
import { renderApp } from '@/test/render'
import { LoginPage } from './LoginPage'
import { RegisterPage } from './RegisterPage'

const routes = [
  { path: '/cadastro', element: <RegisterPage /> },
  { path: '/login', element: <LoginPage /> },
]

describe('RegisterPage', () => {
  it('valida os campos antes de enviar', async () => {
    const register = vi.spyOn(authApi, 'register')
    renderApp({ routes, initialEntries: ['/cadastro'] })

    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@')
    await userEvent.type(screen.getByLabelText('Senha'), '123')
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(screen.getByText('Informe seu nome.')).toBeInTheDocument()
    expect(screen.getByText('Informe um e-mail válido.')).toBeInTheDocument()
    expect(screen.getByText('A senha precisa ter pelo menos 6 caracteres.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nome')).toHaveFocus()
    expect(register).not.toHaveBeenCalled()
  })

  it('tira o erro do campo assim que ele é corrigido', async () => {
    renderApp({ routes, initialEntries: ['/cadastro'] })
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))
    expect(screen.getByText('Informe seu nome.')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Nome'), 'Ana')

    expect(screen.queryByText('Informe seu nome.')).not.toBeInTheDocument()
    expect(screen.getByText('Informe um e-mail válido.')).toBeInTheDocument()
  })

  it('mostra a mensagem do back quando o e-mail já existe', async () => {
    vi.spyOn(authApi, 'register').mockRejectedValue(
      new HttpError(409, { status: 409, mensagem: 'Email já cadastrado: ana@x.com' }),
    )
    renderApp({ routes, initialEntries: ['/cadastro'] })

    await userEvent.type(screen.getByLabelText('Nome'), 'Ana Souza')
    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@x.com')
    await userEvent.type(screen.getByLabelText('Senha'), '123456')
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email já cadastrado: ana@x.com')
  })

  it('após cadastrar, leva ao login com o e-mail preenchido', async () => {
    const register = vi
      .spyOn(authApi, 'register')
      .mockResolvedValue({ id: 7, nome: 'Ana Souza', email: 'ana@x.com' })
    renderApp({ routes, initialEntries: ['/cadastro'] })

    await userEvent.type(screen.getByLabelText('Nome'), '  Ana Souza ')
    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@x.com')
    await userEvent.type(screen.getByLabelText('Senha'), '123456')
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(register).toHaveBeenCalledWith({
      nome: 'Ana Souza',
      email: 'ana@x.com',
      senha: '123456',
    })
    expect(await screen.findByTestId('location')).toHaveTextContent('/login')
    expect(screen.getByText(/Conta criada/)).toBeInTheDocument()
    expect(screen.getByLabelText('E-mail')).toHaveValue('ana@x.com')
  })
})
