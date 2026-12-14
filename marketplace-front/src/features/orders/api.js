import { env } from '@/config/env'
import { http } from '@/lib/http'
import { mockOrdersApi } from './mock'

// Back: { id, compradorId, compradorNome, dataPedido, itens: [...], total }
export function mapOrder(dto) {
  return {
    id: dto.id,
    createdAt: dto.dataPedido,
    total: Number(dto.total),
    items: dto.itens.map((item) => ({
      productId: item.produtoId,
      name: item.produtoNome,
      qty: item.quantidade,
      unitPrice: Number(item.precoUnitario),
      subtotal: Number(item.subtotal),
    })),
  }
}

export const realOrdersApi = {
  // POST /pedidos (protegida). O comprador é o usuário do token, por isso não vai no corpo.
  // O back valida e debita o estoque; não existe gateway de pagamento.
  create: async (cartItems) => {
    const body = { itens: cartItems.map((item) => ({ produtoId: item.id, quantidade: item.qty })) }
    return mapOrder(await http.post('/pedidos', body, { auth: true }))
  },
}

export const ordersApi = env.useMock ? mockOrdersApi : realOrdersApi
