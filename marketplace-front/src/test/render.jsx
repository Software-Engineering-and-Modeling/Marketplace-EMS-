import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { AuthProvider } from '@/features/auth/AuthProvider'
import { saveSession } from '@/features/auth/session'
import { CartProvider } from '@/features/cart/CartProvider'

// Mostra a rota atual: os testes conferem redirecionamentos por ela
function LocationProbe() {
  const location = useLocation()
  return <output data-testid="location">{location.pathname + location.search}</output>
}

// Monta a página com os mesmos providers do app e um roteador em memória.
// routes: [{ path, element }]; session: sessão já logada (opcional)
export function renderApp({ routes, initialEntries = ['/'], session } = {}) {
  if (session) saveSession(session)
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const router = createMemoryRouter(
    routes.map((route) => ({
      ...route,
      element: (
        <>
          {route.element}
          <LocationProbe />
        </>
      ),
    })),
    { initialEntries },
  )
  const utils = render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <RouterProvider router={router} />
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>,
  )
  return { ...utils, router, queryClient }
}
