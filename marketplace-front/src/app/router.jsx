import { createBrowserRouter } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { CartPage } from '@/pages/CartPage'
import Checkout from '@/pages/Checkout'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { NewProductPage } from '@/pages/NewProductPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RegisterPage } from '@/pages/RegisterPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'carrinho', element: <CartPage /> },
      // Checkout e anúncio exigem login (RequireAuth dentro das páginas)
      { path: 'checkout', element: <Checkout /> },
      { path: 'cadastro', element: <RegisterPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'produtos/novo', element: <NewProductPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
