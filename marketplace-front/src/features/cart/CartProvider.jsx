import { useEffect, useMemo, useReducer } from 'react'
import { CartContext } from './CartContext'
import { cartReducer, initialCartState, selectCount, selectSubtotal } from './cartReducer'

const STORAGE_KEY = 'marketplace:cart'

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved?.items) ? saved : initialCartState
  } catch {
    return initialCartState
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCart)

  // o carrinho sobrevive a recarregar a página
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // armazenamento indisponível (modo privado, cota cheia): segue só em memória
    }
  }, [state])

  const value = useMemo(
    () => ({
      items: state.items,
      count: selectCount(state),
      subtotal: selectSubtotal(state),
      addItem: (product, qty = 1) => dispatch({ type: 'add', product, qty }),
      setQty: (id, qty) => dispatch({ type: 'setQty', id, qty }),
      removeItem: (id) => dispatch({ type: 'remove', id }),
      clear: () => dispatch({ type: 'clear' }),
    }),
    [state],
  )

  return <CartContext value={value}>{children}</CartContext>
}
