import { Link } from 'react-router'
import { useCart } from '../useCart'
import styles from './CartLink.module.css'

export function CartLink() {
  const { count } = useCart()

  return (
    <Link to="/carrinho" className={styles.link} aria-label={`Carrinho, ${count} itens`}>
      Carrinho
      {count > 0 && <span className={styles.badge}>{count}</span>}
    </Link>
  )
}
