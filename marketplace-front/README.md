# Marketplace Front

Frontend em React + Vite (JavaScript).

## Scripts

```bash
npm install
npm run dev           # servidor de desenvolvimento
npm run build         # build de produção
npm run preview       # serve o build localmente
npm run lint          # oxlint
npm run format        # prettier
npm test              # vitest
```

Copie `.env.example` para `.env`. Por padrão o front chama `/api/...` e o proxy do Vite
(`vite.config.js`) repassa para o back Spring Boot em `http://localhost:8080`, sem o prefixo `/api`.
Com `VITE_USE_MOCK=true` o app roda sem back, com dados em memória.

## Fluxo integrado ao back

- `/cadastro` → `POST /usuarios`; `/login` → `POST /auth/login` (JWT guardado em `localStorage`).
- `/produtos/novo` (exige login) → `POST /produtos`.
- `/checkout` (exige login) → `POST /pedidos` com os itens do carrinho. Não há gateway de pagamento:
  frete, cupom e pagamento são só ilustrativos.
- O back não deixa o vendedor comprar o próprio produto: use outra conta para comprar.

## Estrutura

```
src/
├── app/            # App, providers globais e definição de rotas
├── components/
│   ├── layout/     # Layouts (header, shell da aplicação)
│   └── ui/         # Componentes visuais reutilizáveis (Button, ...)
├── config/         # Leitura de variáveis de ambiente
├── features/       # Módulos por domínio (api, hooks, componentes)
│   └── products/
├── lib/            # Cliente HTTP, QueryClient e utilitários
├── pages/          # Páginas ligadas às rotas
├── styles/         # CSS global
└── test/           # Setup dos testes
```

Imports usam o alias `@/` apontando para `src/`.

## Stack

- React 19 + Vite
- React Router (roteamento)
- TanStack Query (dados do servidor)
- CSS Modules
- Vitest + Testing Library
- oxlint + Prettier
