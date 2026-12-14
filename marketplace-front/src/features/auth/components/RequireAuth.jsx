import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../useAuth'

// Sem login, manda para /login lembrando a página de origem (volta para ela depois)
export function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return children
}
