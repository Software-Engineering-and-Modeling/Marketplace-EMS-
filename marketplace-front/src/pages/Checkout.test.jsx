import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ordersApi } from '@/features/orders/api'
import { HttpError } from '@/lib/http'
import { loggedSession } from '@/test/fixtures'
import { renderApp } from '@/test/render'
import Checkout from './Checkout'

const routes = [
  { path: '/checkout', element: <Checkout /> },
  { path: '/login', element: <p>Login</p> },
]

const putInCart = (items) => localStorage.setItem('marketplace:cart', JSON.stringify({ items }))

async function fillDeliveryAndGoToReview() {
  // nome e e-mail vêm preenchidos do usuário logado
  await userEvent.type(screen.getByLabelText('Telefone'), '79999990000')
  await userEvent.type(screen.getByLabelText('CPF'), '52998224725')
  await userEvent.type(screen.getByLabelText('CEP'), '49000000')
  await userEvent.type(screen.getByLabelText('Rua'), 'Rua A')
  await userEvent.type(screen.getByLabelText('Número'), '10')
  await userEvent.type(screen.getByLabelText('Bairro'), 'Centro')
  await userEvent.type(screen.getByLabelText('Cidade'), 'Aracaju')
  await userEvent.type(screen.getByLabelText('UF'), 'se')
  await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
  await userEvent.click(screen.getByRole('button', { name: 'Continuar' }))
}

describe('Checkout', () => {
  it('exige login', async () => {
    putInCart([{ id: 3, name: 'Caneca', price: 20, qty: 1 }])
    renderApp({ routes, initialEntries: ['/checkout'] })
    expect(await screen.findByTestId('location')).toHaveTextContent('/login')
  })

  it('cria o pedido no back, mostra o número e limpa o carrinho', async () => {
    putInCart([{ id: 3, name: 'Caneca', price: 20, qty: 2 }])
    const create = vi.spyOn(ordersApi, 'create').mockResolvedValue({
      id: 15,
      createdAt: '2026-12-03T18:00:00',
      total: 40,
      items: [{ productId: 3, name: 'Caneca', qty: 2, unitPrice: 20, subtotal: 40 }],
    })
    renderApp({ routes, initialEntries: ['/checkout'], session: loggedSession() })

    expect(screen.getByLabelText('Nome completo')).toHaveValue('Ana Souza')
    expect(screen.getByLabelText('E-mail')).toHaveValue('ana@exemplo.com')
    await fillDeliveryAndGoToReview()
    await userEvent.click(screen.getByTestId('checkout-submit'))

    expect(create).toHaveBeenCalledWith([{ id: 3, name: 'Caneca', price: 20, qty: 2 }])
    expect(await screen.findByTestId('order-number')).toHaveTextContent('#15')
    expect(JSON.parse(localStorage.getItem('marketplace:cart')).items).toEqual([])
  })

  it('mostra o erro do back (estoque insuficiente) e mantém o carrinho', async () => {
    putInCart([{ id: 3, name: 'Caneca', price: 20, qty: 9 }])
    vi.spyOn(ordersApi, 'create').mockRejectedValue(
      new HttpError(409, { mensagem: 'Estoque insuficiente para o produto: Caneca' }),
    )
    renderApp({ routes, initialEntries: ['/checkout'], session: loggedSession() })

    await fillDeliveryAndGoToReview()
    await userEvent.click(screen.getByTestId('checkout-submit'))

    expect(
      await screen.findByText('Estoque insuficiente para o produto: Caneca'),
    ).toBeInTheDocument()
    expect(screen.getByTestId('checkout-submit')).toBeEnabled()
    expect(JSON.parse(localStorage.getItem('marketplace:cart')).items).toHaveLength(1)
  })
})
