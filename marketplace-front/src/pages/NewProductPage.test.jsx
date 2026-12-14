import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { productsApi } from '@/features/products/api'
import { loggedSession } from '@/test/fixtures'
import { renderApp } from '@/test/render'
import { NewProductPage } from './NewProductPage'

const routes = [
  { path: '/produtos/novo', element: <NewProductPage /> },
  { path: '/login', element: <p>Login</p> },
  { path: '/', element: <p>Lista</p> },
]

describe('NewProductPage', () => {
  it('exige login', async () => {
    renderApp({ routes, initialEntries: ['/produtos/novo'] })
    expect(await screen.findByTestId('location')).toHaveTextContent('/login')
  })

  it('valida nome, preço e estoque', async () => {
    const create = vi.spyOn(productsApi, 'create')
    renderApp({ routes, initialEntries: ['/produtos/novo'], session: loggedSession() })

    await userEvent.type(screen.getByLabelText('Preço (R$)'), '0')
    await userEvent.type(screen.getByLabelText('Estoque'), '1,5')
    await userEvent.click(screen.getByRole('button', { name: 'Publicar produto' }))

    expect(screen.getByText('Informe o nome do produto.')).toBeInTheDocument()
    expect(screen.getByText('Informe um preço maior que zero.')).toBeInTheDocument()
    expect(
      screen.getByText('Informe um número inteiro de unidades, a partir de 1.'),
    ).toBeInTheDocument()
    expect(create).not.toHaveBeenCalled()
  })

  it('envia o produto e volta para a lista com aviso', async () => {
    const create = vi
      .spyOn(productsApi, 'create')
      .mockResolvedValue({ id: 21, name: 'Luminária', price: 74.9, stock: 3 })
    renderApp({ routes, initialEntries: ['/produtos/novo'], session: loggedSession() })

    await userEvent.type(screen.getByLabelText('Nome do produto'), 'Luminária')
    await userEvent.type(screen.getByLabelText('Descrição (opcional)'), 'LED de mesa')
    await userEvent.type(screen.getByLabelText('Preço (R$)'), '74,90')
    await userEvent.type(screen.getByLabelText('Estoque'), '3')
    await userEvent.click(screen.getByRole('button', { name: 'Publicar produto' }))

    expect(create).toHaveBeenCalledWith({
      name: 'Luminária',
      description: 'LED de mesa',
      price: 74.9,
      stock: 3,
    })
    expect(await screen.findByText('Lista')).toBeInTheDocument()
  })
})
