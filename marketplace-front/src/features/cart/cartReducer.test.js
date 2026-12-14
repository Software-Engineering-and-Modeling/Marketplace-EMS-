import { cartReducer, initialCartState, selectCount, selectSubtotal } from './cartReducer'

const camiseta = { id: 1, name: 'Camiseta', price: 50 }
const tenis = { id: 2, name: 'Tênis', price: 300 }

describe('cartReducer', () => {
  it('adiciona um item novo', () => {
    const state = cartReducer(initialCartState, { type: 'add', product: camiseta })
    expect(state.items).toEqual([{ id: 1, name: 'Camiseta', price: 50, qty: 1 }])
  })

  it('soma a quantidade ao adicionar um item que já existe', () => {
    let state = cartReducer(initialCartState, { type: 'add', product: camiseta })
    state = cartReducer(state, { type: 'add', product: camiseta, qty: 2 })
    expect(state.items).toHaveLength(1)
    expect(state.items[0].qty).toBe(3)
  })

  it('remove o item quando a quantidade chega a zero', () => {
    let state = cartReducer(initialCartState, { type: 'add', product: camiseta })
    state = cartReducer(state, { type: 'setQty', id: 1, qty: 0 })
    expect(state.items).toEqual([])
  })

  it('limita a quantidade máxima', () => {
    const state = cartReducer(initialCartState, { type: 'add', product: camiseta, qty: 500 })
    expect(state.items[0].qty).toBe(99)
  })

  it('calcula contagem e subtotal', () => {
    let state = cartReducer(initialCartState, { type: 'add', product: camiseta, qty: 2 })
    state = cartReducer(state, { type: 'add', product: tenis })
    expect(selectCount(state)).toBe(3)
    expect(selectSubtotal(state)).toBe(400)
  })

  it('limpa o carrinho', () => {
    const state = cartReducer({ items: [{ ...camiseta, qty: 1 }] }, { type: 'clear' })
    expect(state.items).toEqual([])
  })
})
