import { env } from '@/config/env'
import { http } from '@/lib/http'
import { filterProducts, mockProductsApi } from './mock'

// Única tradução entre o formato do back (pt) e o do front (en).
// Back: { id, nome, descricao, preco, quantidadeEstoque, vendedorId, vendedorNome }
export function mapProduct(dto) {
  return {
    id: dto.id,
    name: dto.nome,
    description: dto.descricao,
    price: Number(dto.preco),
    stock: dto.quantidadeEstoque,
    sellerId: dto.vendedorId,
    sellerName: dto.vendedorNome,
  }
}

const toProdutoRequest = ({ name, description, price, stock }) => ({
  nome: name,
  descricao: description,
  preco: price,
  quantidadeEstoque: stock,
})

export const realProductsApi = {
  // GET /produtos não aceita filtros: busca, faixa de preço e ordenação são aplicadas
  // aqui, com a mesma função do modo mock (params: { q, category, minPrice, maxPrice, sort })
  list: async (params = {}) => {
    const data = await http.get('/produtos')
    return filterProducts(data.map(mapProduct), params)
  },
  getById: async (id) => mapProduct(await http.get(`/produtos/${id}`)),
  // POST /produtos (protegida): o vendedor é o usuário do token
  create: async (input) =>
    mapProduct(await http.post('/produtos', toProdutoRequest(input), { auth: true })),
}

export const productsApi = env.useMock ? mockProductsApi : realProductsApi
