# Node Send Email Jobs

API REST para cadastro e gerenciamento de usuários, categorias e produtos, desenvolvida com Node.js, Express e TypeScript. O projeto segue uma organização baseada em SOLID, com casos de uso separados dos controllers e repositórios; o cadastro de usuário envia um e-mail de boas-vindas pelo Nodemailer usando o Mailtrap.

## O que a API faz

- Cadastra, lista, atualiza e remove usuários.
- Cadastra, lista, atualiza e remove categorias.
- Cadastra, lista, atualiza e remove produtos.
- Persiste os dados com TypeORM e SQLite.
- Criptografa a senha dos usuários com bcrypt.
- Envia um e-mail de boas-vindas ao cadastrar um usuário.
- Disponibiliza documentação Swagger em `/docs`.
- Inclui Bull, Redis e ioredis nas dependências, mas o processamento por fila ainda não está integrado ao fluxo.

## Stack

- **Node.js** e **TypeScript**
- **Express** para a API HTTP e **CORS** para habilitar requisições cross-origin
- **TypeORM** para entidades, repositórios e migrations
- **SQLite** como banco de dados configurado no projeto
- **bcrypt** para criptografia de senhas
- **Nodemailer** e **Mailtrap** para envio de e-mail
- **Jest** para testes
- **Swagger UI** para documentação em `/docs`
- **Bull/Redis** como dependências futuras para processamento em fila

## Estrutura do projeto

```text
.
├── src/
│   ├── database/
│   │   ├── database.sqlite         # Banco SQLite usado pelo projeto
│   │   ├── migrations/             # Migrations do TypeORM
│   │   └── index.ts                # Inicialização da conexão
│   ├── modules/
│   │   ├── users/
│   │   ├── categories/
│   │   └── products/
│   │       ├── entities/           # Entidades TypeORM
│   │       ├── repositories/       # Contratos e implementação dos repositórios
│   │       ├── routes/             # Rotas HTTP
│   │       └── useCases/           # Casos de uso e controllers
│   ├── providers/
│   │   ├── IMailProvider.ts        # Contrato de envio de e-mail
│   │   └── implementations/
│   │       └── MailtrapProvider.ts
│   ├── routes/
│   │   └── index.ts                # Registro das rotas dos módulos
│   ├── swagger.json
│   └── server.ts
├── .env.example
├── ormconfig.ts
├── nodemon.json
├── package.json
└── tsconfig.json
```

A conexão do TypeORM é definida em `ormconfig.ts`. As entidades e migrations são carregadas a partir de `src/modules/**/entities` e `src/database/migrations`.

## Requisitos

- Node.js 16 ou superior
- npm
- Conta ou sandbox do Mailtrap para receber os e-mails

## Configuração local

Instale as dependências e crie o arquivo de ambiente:

```bash
npm install
cp .env.example .env
```

Exemplo de configuração:

```env
DB_CONN=sqlite
DB_NAME=src/database/database.sqlite

MAIL_USERNAME=seu_usuario_mailtrap
MAIL_PASSWORD=sua_senha_mailtrap
```

As variáveis `DB_CONN` e `DB_NAME` configuram a conexão declarada em `ormconfig.ts`. Para usar o SQLite existente, `DB_CONN=sqlite` e `DB_NAME=src/database/database.sqlite`.

Execute as migrations:

```bash
npm run typeorm migration:run
```

Inicie a API em modo de desenvolvimento:

```bash
npm run dev
```

Por padrão, o servidor usa a porta `3333`. A documentação Swagger fica disponível em `http://localhost:3333/docs`.

## Docker

Crie o arquivo `.env` a partir do exemplo e ajuste as credenciais do Mailtrap, se quiser testar o envio de e-mail:

```bash
cp .env.example .env
```

As credenciais e o nome do banco PostgreSQL podem ser alterados pelas variáveis `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB` no `.env`. Os valores do exemplo são somente para desenvolvimento local.

Construa a imagem e inicie a API, o PostgreSQL e o Redis:

```bash
docker compose up --build
```

O Compose aguarda os serviços de banco e cache ficarem saudáveis e executa as migrations antes de iniciar a API. Endereços locais:

- API: `http://localhost:3333`
- Swagger: `http://localhost:3333/docs`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

Os dados do PostgreSQL e do Redis são mantidos em volumes Docker. Para parar os serviços, use `Ctrl+C` e execute `docker compose down`. Para apagar também os dados persistidos, execute `docker compose down -v`.

O cadastro de usuário ainda envia e-mail diretamente; Bull/Redis está disponível no ambiente, mas não há processamento de jobs integrado ao fluxo da aplicação.

## Endpoint

Todas as rotas são públicas e recebem ou retornam JSON.

### Usuários

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/users` | Lista os usuários |
| `POST` | `/users` | Cadastra um usuário e envia o e-mail de boas-vindas |
| `PUT` | `/users/:id` | Atualiza um usuário |
| `DELETE` | `/users/:id` | Remove um usuário |

Exemplo de cadastro:

```http
POST /users
Content-Type: application/json

{
  "name": "Raycon Lima",
  "email": "raycon@example.com",
  "password": "minha-senha"
}
```

Um usuário com o mesmo e-mail não pode ser cadastrado novamente. A senha é armazenada com hash bcrypt e não é selecionada nas consultas por padrão.

### Categorias

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/categories` | Lista as categorias |
| `POST` | `/categories` | Cadastra uma categoria |
| `PUT` | `/categories/:id` | Atualiza uma categoria |
| `DELETE` | `/categories/:id` | Remove uma categoria |

Exemplo:

```json
{
  "name": "Informática",
  "description": "Produtos de informática"
}
```

### Produtos

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/products` | Lista os produtos |
| `POST` | `/products` | Cadastra um produto |
| `PUT` | `/products/:id` | Atualiza um produto |
| `DELETE` | `/products/:id` | Remove um produto |

Exemplo:

```json
{
  "name": "Notebook",
  "price": 3500,
  "description": "Notebook para trabalho",
  "category": {
    "id": "uuid-da-categoria"
  }
}
```

Em geral, erros de validação ou regras de negócio são retornados pelo controller com `400 Bad Request` e corpo `{ "message": "..." }`. Respostas de criação podem usar `201 Created`.

## Testes

O comando configurado é:

```bash
npm test
```

Atualmente, não há arquivos de teste unitário ou de integração no repositório. As dependências Jest, ts-jest e Supertest estão disponíveis, mas nenhuma suíte foi adicionada.

## Decisões técnicas

- `Create`, `Update`, `Destroy` e `List` estão organizados como casos de uso independentes da implementação HTTP.
- Controllers concentram a leitura da requisição e a resposta, mantendo a regra de negócio nos use cases.
- Repositórios são abstraídos por interfaces, permitindo trocar a implementação sem alterar o use case.
- A entidade `User` usa UUID, valida duplicidade por e-mail e aplica hash à senha antes de persistir.
- O cadastro cria o usuário antes de chamar `MailtrapProvider`; portanto, uma falha no provedor de e-mail pode resultar em erro após a persistência.
- `MailtrapProvider` usa diretamente `smtp.mailtrap.io` na porta `2525`.
- Bull/Redis estão configurados apenas como dependências ou código comentado; nenhum job ou fila está ativo no fluxo atual.
