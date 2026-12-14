// Modo demonstração (VITE_USE_MOCK=true): pedido criado só em memória
let nextId = 1000
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const mockOrdersApi = {
  create: async (cartItems) => {
    await delay(600)
    const items = cartItems.map((item) => ({
      productId: item.id,
      name: item.name,
      qty: item.qty,
      unitPrice: item.price,
      subtotal: item.price * item.qty,
    }))
    return {
      id: nextId++,
      createdAt: new Date().toISOString(),
      total: items.reduce((sum, item) => sum + item.subtotal, 0),
      items,
    }
  },
}
