import { configureAuth } from '@/lib/http'
import { mapProduct, realProductsApi } from './api'

const dto = (over = {}) => ({
  id: 3,
  nome: 'Caneca azul',
  descricao: 'Cerâmica',
  preco: 39.9,
  quantidadeEstoque: 5,
  vendedorId: 7,
  vendedorNome: 'Ana',
  ...over,
})

function stubFetch(status, body) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: status < 300,
    status,
    json: () => Promise.resolve(body),
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('mapProduct', () => {
  it('traduz os campos do back para os do front', () => {
    expect(mapProduct(dto())).toEqual({
      id: 3,
      name: 'Caneca azul',
      description: 'Cerâmica',
      price: 39.9,
      stock: 5,
      sellerId: 7,
      sellerName: 'Ana',
    })
  })
})

describe('realProductsApi', () => {
  it('lista /produtos e aplica busca e ordenação no front (o back não filtra)', async () => {
    const fetchMock = stubFetch(200, [
      dto({ id: 1, nome: 'Tênis', preco: 300 }),
      dto({ id: 2, nome: 'Caneca', preco: 20 }),
      dto({ id: 3, nome: 'Caneca grande', preco: 50 }),
    ])

    const result = await realProductsApi.list({ q: 'caneca', sort: 'price-desc' })

    expect(fetchMock.mock.calls[0][0]).toBe('/api/produtos')
    expect(result.map((p) => p.id)).toEqual([3, 2])
  })

  it('busca um produto por id', async () => {
    const fetchMock = stubFetch(200, dto({ id: 9 }))
    const product = await realProductsApi.getById(9)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/produtos/9')
    expect(product.name).toBe('Caneca azul')
  })

  it('cria produto com o token e o corpo no formato do back', async () => {
    const fetchMock = stubFetch(201, dto({ id: 11, nome: 'Luminária' }))
    configureAuth({ getToken: () => 'tkn', onUnauthorized: () => {} })

    const created = await realProductsApi.create({
      name: 'Luminária',
      description: 'LED',
      price: 74.9,
      stock: 3,
    })

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/produtos')
    expect(init.method).toBe('POST')
    expect(init.headers.Authorization).toBe('Bearer tkn')
    expect(JSON.parse(init.body)).toEqual({
      nome: 'Luminária',
      descricao: 'LED',
      preco: 74.9,
      quantidadeEstoque: 3,
    })
    expect(created).toMatchObject({ id: 11, name: 'Luminária' })
  })
})
