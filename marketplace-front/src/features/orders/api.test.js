import { configureAuth } from '@/lib/http'
import { realOrdersApi } from './api'

describe('realOrdersApi.create', () => {
  it('envia os itens do carrinho para POST /pedidos com o token', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: () =>
        Promise.resolve({
          id: 15,
          compradorId: 7,
          compradorNome: 'Ana',
          dataPedido: '2026-12-03T18:00:00',
          itens: [
            { produtoId: 3, produtoNome: 'Caneca', quantidade: 2, precoUnitario: 20, subtotal: 40 },
          ],
          total: 40,
        }),
    })
    vi.stubGlobal('fetch', fetchMock)
    configureAuth({ getToken: () => 'tkn', onUnauthorized: () => {} })

    const order = await realOrdersApi.create([{ id: 3, name: 'Caneca', price: 20, qty: 2 }])

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/pedidos')
    expect(init.headers.Authorization).toBe('Bearer tkn')
    // o comprador não vai no corpo: o back usa o usuário do token
    expect(JSON.parse(init.body)).toEqual({ itens: [{ produtoId: 3, quantidade: 2 }] })
    expect(order).toEqual({
      id: 15,
      createdAt: '2026-12-03T18:00:00',
      total: 40,
      items: [{ productId: 3, name: 'Caneca', qty: 2, unitPrice: 20, subtotal: 40 }],
    })
  })
})
