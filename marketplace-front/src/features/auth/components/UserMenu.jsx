import { Link, NavLink, useLocation } from 'react-router'
import { useAuth } from '../useAuth'
import styles from './UserMenu.module.css'

const navClass = ({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`

export function UserMenu() {
  const { user, isAuthenticated, signOut } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return (
      <nav className={styles.nav} aria-label="Conta">
        <Link to="/login" state={{ from: location }} className={styles.link}>
          Entrar
        </Link>
        <NavLink to="/cadastro" className={`${styles.link} ${styles.cta}`}>
          Criar conta
        </NavLink>
      </nav>
    )
  }

  return (
    <nav className={styles.nav} aria-label="Conta">
      <NavLink to="/produtos/novo" className={navClass}>
        Anunciar produto
      </NavLink>
      <span className={styles.user} data-testid="current-user" title={user.email}>
        <span className={styles.greeting}>Olá,</span>
        <strong>{user.nome}</strong>
      </span>
      <button type="button" className={styles.logout} onClick={() => signOut()}>
        Sair
      </button>
    </nav>
  )
}
