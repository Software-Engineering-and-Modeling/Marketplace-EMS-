import { configureAuth, getErrorMessage, http, HttpError } from './http'

function stubFetch(status, body) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('http', () => {
  afterEach(() => configureAuth({ getToken: () => null, onUnauthorized: () => {} }))

  it('envia Authorization: Bearer só nas chamadas com auth', async () => {
    const fetchMock = stubFetch(200, {})
    configureAuth({ getToken: () => 'tkn', onUnauthorized: vi.fn() })

    await http.post('/produtos', { nome: 'X' }, { auth: true })
    await http.get('/produtos')

    expect(fetchMock.mock.calls[0][0]).toBe('/api/produtos')
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer tkn')
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBeUndefined()
  })

  it('avisa a sessão quando uma chamada autenticada recebe 401', async () => {
    stubFetch(401, { status: 401, mensagem: 'Token inválido ou expirado' })
    const onUnauthorized = vi.fn()
    configureAuth({ getToken: () => 'tkn', onUnauthorized })

    await expect(http.post('/pedidos', {}, { auth: true })).rejects.toBeInstanceOf(HttpError)
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it('não desloga em 401 de rota pública (ex.: senha errada no login)', async () => {
    stubFetch(401, { mensagem: 'Email ou senha inválidos' })
    const onUnauthorized = vi.fn()
    configureAuth({ getToken: () => 'tkn', onUnauthorized })

    await expect(http.post('/auth/login', {})).rejects.toBeInstanceOf(HttpError)
    expect(onUnauthorized).not.toHaveBeenCalled()
  })
})

describe('getErrorMessage', () => {
  it('usa a mensagem do ErroResponse do back', () => {
    expect(getErrorMessage(new HttpError(409, { mensagem: 'Estoque insuficiente' }))).toBe(
      'Estoque insuficiente',
    )
  })

  it('explica falha de rede e cai no texto padrão nos demais casos', () => {
    expect(getErrorMessage(new TypeError('Failed to fetch'))).toMatch(/servidor/i)
    expect(getErrorMessage(new HttpError(500, null), 'Falhou.')).toBe('Falhou.')
  })
})
