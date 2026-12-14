export const env = {
  // "/api" passa pelo proxy do Vite até o back (ver vite.config.js)
  apiUrl: import.meta.env.VITE_API_URL ?? '/api',
  // true = usa dados de exemplo em memória (src/features/*/mock.js) em vez da API
  useMock: import.meta.env.VITE_USE_MOCK === 'true',
}
