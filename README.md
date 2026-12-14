# Marketplace

Marketplace simples com API REST em Java 21 e Spring Boot (raiz do repositório) e
frontend em React + Vite (pasta [`marketplace-front/`](marketplace-front/)).
Projeto de estudo: cada etapa foi feita passo a passo, com foco em entender as
decisões de arquitetura (camadas, DTOs, transações, tratamento de erros).

## Funcionalidades (v1)

- **Usuários**: cadastro, consulta, edição e exclusão da própria conta. Um usuário pode ser comprador e/ou vendedor.
- **Produtos**: CRUD completo, com preço, estoque e vendedor. O vendedor é
  o usuário logado que criou o produto, e só ele pode alterá-lo ou excluí-lo.
- **Exclusão lógica (soft delete)**: o `DELETE` de usuário e de produto não
  apaga o registro — marca como inativo. Registros inativos são tratados como
  inexistentes (somem das listagens e respondem 404), e os produtos de um
  vendedor inativo também somem. O histórico de pedidos fica intacto.
- **Pedidos**: criação e listagem. Ao criar um pedido, o estoque de cada
  produto é validado e debitado.
  - Tudo ou nada: se um item do pedido falhar (ex.: estoque insuficiente),
    nenhum estoque é alterado (`@Transactional`).
  - O preço de cada item vem do banco, não da requisição.
  - A resposta traz o subtotal de cada item e o total do pedido.

## Tecnologias

- Java 21
- Spring Boot 4 (Web MVC, Data JPA, Validation)
- PostgreSQL 16 (via Docker)
- Maven (com Maven Wrapper)
- React 19 + Vite (frontend)

## Estrutura

```
marketplace-front/    # Frontend React (tem README próprio)
http/                 # Roteiros de teste da API
docker-compose.yml    # Banco PostgreSQL
src/main/java/com/ernandesventura/marketplace/
├── controller/   # Endpoints REST
├── service/      # Regras de negócio
├── repository/   # Acesso ao banco (Spring Data JPA)
├── model/        # Entidades JPA (Usuario, Produto, Pedido, ItemPedido)
├── dto/          # Records de entrada/saída (Request/Response)
└── exception/    # Exceções customizadas e handler global
```

## Como rodar

São três partes, nesta ordem: banco, back e front. O back e o front ficam
rodando ao mesmo tempo, cada um no seu terminal.

**Pré-requisitos**

- Git
- Java 21 (JDK)
- Docker com Docker Compose. No Windows e no macOS, deixe o Docker Desktop aberto
- Node.js 24 LTS (24.15 ou mais novo), que já inclui o npm. O Node 22 também serve, a partir da 22.22.2

Não é preciso instalar o Maven: o projeto usa o Maven Wrapper.

### 1. Baixe o projeto

```bash
git clone https://github.com/Software-Engineering-and-Modeling/Marketplace-EMS-.git
cd Marketplace-EMS-
```

### 2. Suba o banco de dados

Na raiz do projeto:

```bash
docker compose up -d
```

### 3. Rode o back

Ainda na raiz do projeto:

```bash
# Linux, macOS ou Git Bash
./mvnw spring-boot:run
```

```powershell
# Windows (PowerShell)
.\mvnw.cmd spring-boot:run
```

Na primeira vez demora mais, porque o Maven baixa as dependências. O back está
pronto quando aparecer `Started MarketplaceApplication`. As tabelas são criadas
automaticamente (`ddl-auto=update`).

Para conferir, abra <http://localhost:8080/produtos>. Com o banco vazio, a
resposta é `[]`.

### 4. Rode o front

Em **outro terminal**, a partir da raiz do projeto:

```bash
cd marketplace-front
npm ci
npm run dev
```

Abra o endereço que o Vite mostrar, normalmente <http://localhost:5173>.

### 5. Teste a integração

O banco começa vazio, então a vitrine aparece sem produtos.

1. Crie uma conta em **/cadastro** e entre com ela.
2. Cadastre um produto em **/produtos/novo**. Ele deve aparecer na vitrine.
3. Saia e crie **outra** conta: o vendedor não pode comprar o próprio produto.
4. Com a segunda conta, adicione o produto ao carrinho e finalize a compra. O
   pagamento é só ilustrativo, nada é cobrado.

### Como o front fala com o back

O front chama `/api/...` e o servidor de desenvolvimento do Vite repassa para
`http://localhost:8080`, sem o prefixo `/api`. Por isso não é preciso configurar
CORS nem criar um arquivo `.env`.

Esse repasse existe só no desenvolvimento local. Para publicar o front, será
preciso configurar um proxy equivalente no servidor.

Para ver só o front, sem banco nem back, copie `marketplace-front/.env.example`
para `marketplace-front/.env`, troque para `VITE_USE_MOCK=true` e reinicie o
`npm run dev`.

### Para parar

Use `Ctrl+C` nos terminais do back e do front. Para o banco:

```bash
docker compose down      # para o banco e mantém os dados
docker compose down -v   # para o banco e APAGA os dados
```

### Problemas comuns

| Sintoma | O que verificar |
|---------|-----------------|
| `docker compose` não conecta | O Docker Desktop precisa estar aberto |
| Porta 5432 em uso | Já existe outro PostgreSQL rodando na máquina. Pare-o antes de subir o banco |
| Porta 8080 em uso | Feche o outro programa que usa a porta: o front espera o back na 8080 |
| `JAVA_HOME` ou versão do Java | `java -version` deve mostrar 21, e `JAVA_HOME` deve apontar para esse JDK |
| Vitrine mostra erro ao carregar | O back precisa estar rodando: abra <http://localhost:8080/produtos> |

## Endpoints

São públicos apenas o cadastro (`POST /usuarios`), o login e a consulta de
produtos (`GET`). Os demais exigem o header `Authorization: Bearer <token>`.

### Usuários

| Método | Rota             | Descrição          |
|--------|------------------|--------------------|
| GET    | `/usuarios/{id}` | Busca por ID       |
| POST   | `/usuarios`      | Cria um usuário    |
| PUT    | `/usuarios/{id}` | Atualiza           |
| DELETE | `/usuarios/{id}` | Remove (inativa)   |

### Produtos

| Método | Rota             | Descrição          |
|--------|------------------|--------------------|
| GET    | `/produtos`      | Lista todos        |
| GET    | `/produtos/{id}` | Busca por ID       |
| POST   | `/produtos`      | Cria um produto    |
| PUT    | `/produtos/{id}` | Atualiza           |
| DELETE | `/produtos/{id}` | Remove (inativa)   |

### Pedidos

| Método | Rota       | Descrição          |
|--------|------------|--------------------|
| GET    | `/pedidos` | Lista os do usuário logado |
| POST   | `/pedidos` | Cria um pedido     |

### Autenticação

| Método | Rota          | Descrição                                                    |
|--------|---------------|--------------------------------------------------------------|
| POST   | `/auth/login` | Email e senha → token JWT. Campo vazio ou email inválido → 400 |

### Notificações (exigem token)

| Método | Rota                         | Descrição                                  |
|--------|------------------------------|--------------------------------------------|
| GET    | `/notificacoes`              | Notificações do usuário logado (mais nova primeiro) |
| PATCH  | `/notificacoes/{id}/lida`    | Marca uma notificação própria como lida    |

As notificações são criadas automaticamente quando um pedido é confirmado:
o comprador recebe "Pedido #N confirmado" e cada vendedor recebe
"Você vendeu Qx Produto". Elas são gravadas na mesma transação do pedido
(se o pedido falha, nenhuma notificação é criada). Teste pelo terminal com
`powershell -ExecutionPolicy Bypass -File http\notificacoes.ps1`.

## Exemplos

**Criar usuário**

```http
POST /usuarios
Content-Type: application/json

{
  "nome": "Comprador Teste",
  "email": "comprador@teste.com",
  "senha": "senha123"
}
```

**Entrar** (a resposta traz o `token` usado nos próximos exemplos)

```http
POST /auth/login
Content-Type: application/json

{
  "email": "comprador@teste.com",
  "senha": "senha123"
}
```

**Criar produto** (o vendedor é o usuário do token)

```http
POST /produtos
Authorization: Bearer <token>
Content-Type: application/json

{
  "nome": "Teclado",
  "descricao": "Teclado mecânico",
  "preco": 150.00,
  "quantidadeEstoque": 10
}
```

Resposta (`201 Created`) — o vendedor aparece só com id e nome:

```json
{
  "id": 1,
  "nome": "Teclado",
  "descricao": "Teclado mecânico",
  "preco": 150.00,
  "quantidadeEstoque": 10,
  "vendedorId": 1,
  "vendedorNome": "Vendedor Teste"
}
```

**Criar pedido** (o comprador é o usuário do token)

```http
POST /pedidos
Authorization: Bearer <token>
Content-Type: application/json

{
  "itens": [
    { "produtoId": 1, "quantidade": 2 }
  ]
}
```

Resposta (`201 Created`):

```json
{
  "id": 1,
  "compradorId": 2,
  "compradorNome": "Comprador Teste",
  "dataPedido": "2026-09-24T20:00:00",
  "itens": [
    {
      "produtoId": 1,
      "produtoNome": "Teclado",
      "quantidade": 2,
      "precoUnitario": 150.00,
      "subtotal": 300.00
    }
  ],
  "total": 300.00
}
```

A pasta [`http/`](http/) tem roteiros de teste para cada recurso
([`usuarios.http`](http/usuarios.http), [`produtos.http`](http/produtos.http),
[`pedidos.http`](http/pedidos.http)), que podem ser executados pelo HTTP
Client do IntelliJ.

## Erros

Os erros de negócio são tratados por um handler global
(`GlobalExceptionHandler`) e retornam um corpo padrão:

```json
{
  "status": 409,
  "mensagem": "Estoque insuficiente para o produto: Mouse",
  "timestamp": "2026-09-24T20:00:00"
}
```

| Status | Quando                                                        |
|--------|---------------------------------------------------------------|
| 404    | Usuário, produto ou vendedor não encontrado ou inativo (em qualquer rota) |
| 400    | Login com campo vazio ou email inválido; compra do próprio produto |
| 401    | Login inválido, ou rota protegida sem token válido            |
| 403    | Acesso à conta ou alteração do produto de outra pessoa        |
| 409    | Estoque insuficiente para o pedido ou email já cadastrado     |

## Próximos passos

- Categorias de produtos
- Frete
- Pagamento (integração com gateway)
- Avaliações de produtos e vendedores
- Imagens de produto
- Pausar/retomar a venda de um produto (reversível, diferente da exclusão)
- Anonimização de dados de usuários excluídos (LGPD)
- IDs únicos com UUID em todas as entidades
