import { Link, useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { MAX_QTY } from '@/features/cart/cartReducer'
import { useCart } from '@/features/cart/useCart'
import styles from './CartPage.module.css'

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function CartPage() {
  const { items, subtotal, setQty, removeItem, clear } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <section>
        <h1>Carrinho</h1>
        <p>Seu carrinho está vazio.</p>
        <Link to="/">Ver produtos</Link>
      </section>
    )
  }

  return (
    <section>
      <h1>Carrinho</h1>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            <div className={styles.info}>
              <strong>{item.name}</strong>
              <span>{currency.format(item.price)}</span>
            </div>
            <div className={styles.qty}>
              <Button
                variant="secondary"
                aria-label={`Diminuir quantidade de ${item.name}`}
                onClick={() => setQty(item.id, item.qty - 1)}
              >
                −
              </Button>
              <span aria-live="polite">{item.qty}</span>
              <Button
                variant="secondary"
                aria-label={`Aumentar quantidade de ${item.name}`}
                disabled={item.qty >= MAX_QTY}
                onClick={() => setQty(item.id, item.qty + 1)}
              >
                +
              </Button>
            </div>
            <strong className={styles.total}>{currency.format(item.price * item.qty)}</strong>
            <Button variant="secondary" onClick={() => removeItem(item.id)}>
              Remover
            </Button>
          </li>
        ))}
      </ul>

      <div className={styles.summary}>
        <p className={styles.subtotal}>
          Subtotal: <strong>{currency.format(subtotal)}</strong>
        </p>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={clear}>
            Esvaziar carrinho
          </Button>
          <Button onClick={() => navigate('/checkout')}>Finalizar compra</Button>
        </div>
      </div>
    </section>
  )
}
