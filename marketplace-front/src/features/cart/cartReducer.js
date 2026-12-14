export const MAX_QTY = 99

export const initialCartState = { items: [] }

const clamp = (qty) => Math.min(Math.max(qty, 0), MAX_QTY)

export function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const { product, qty = 1 } = action
      const exists = state.items.some((item) => item.id === product.id)
      if (exists) {
        return {
          items: state.items.map((item) =>
            item.id === product.id ? { ...item, qty: clamp(item.qty + qty) } : item,
          ),
        }
      }
      // guarda só o que o carrinho precisa (não o objeto inteiro do produto)
      const item = { id: product.id, name: product.name, price: product.price, qty: clamp(qty) }
      return { items: [...state.items, item] }
    }
    case 'setQty': {
      const qty = clamp(action.qty)
      if (qty === 0) return { items: state.items.filter((item) => item.id !== action.id) }
      return { items: state.items.map((item) => (item.id === action.id ? { ...item, qty } : item)) }
    }
    case 'remove':
      return { items: state.items.filter((item) => item.id !== action.id) }
    case 'clear':
      return initialCartState
    default:
      return state
  }
}

export const selectCount = (state) => state.items.reduce((total, item) => total + item.qty, 0)

export const selectSubtotal = (state) =>
  state.items.reduce((total, item) => total + item.price * item.qty, 0)
