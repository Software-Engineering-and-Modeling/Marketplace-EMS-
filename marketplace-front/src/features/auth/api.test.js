import { fakeToken } from '@/test/fixtures'
import { realAuthApi } from './api'

describe('realAuthApi', () => {
  it('cadastra em POST /usuarios', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: () => Promise.resolve({ id: 7, nome: 'Ana', email: 'ana@x.com' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const user = await realAuthApi.register({ nome: 'Ana', email: 'ana@x.com', senha: '123456' })

    expect(fetchMock.mock.calls[0][0]).toBe('/api/usuarios')
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      nome: 'Ana',
      email: 'ana@x.com',
      senha: '123456',
    })
    expect(user).toEqual({ id: 7, nome: 'Ana', email: 'ana@x.com' })
  })

  it('faz login, tira o id do sub do JWT e busca o perfil com o token', async () => {
    const token = fakeToken({ sub: '7', exp: 9999999999 })
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ token, tipo: 'Bearer', expiraEmSegundos: 3600 }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ id: 7, nome: 'Ana', email: 'ana@x.com' }),
      })
    vi.stubGlobal('fetch', fetchMock)

    const session = await realAuthApi.login({ email: 'ana@x.com', senha: '123456' })

    expect(fetchMock.mock.calls[0][0]).toBe('/api/auth/login')
    expect(fetchMock.mock.calls[1][0]).toBe('/api/usuarios/7')
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe(`Bearer ${token}`)
    expect(session).toEqual({ token, user: { id: 7, nome: 'Ana', email: 'ana@x.com' } })
  })
})
