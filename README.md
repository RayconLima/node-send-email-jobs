# Node Send Email Jobs

API REST para cadastro e gerenciamento de usuários, categorias e produtos, desenvolvida com Node.js, Express e TypeScript. O projeto segue uma organização baseada em SOLID, com casos de uso separados dos controllers e repositórios; o cadastro de usuário enfileira um e-mail de boas-vindas, enviado pelo Nodemailer usando o Mailtrap quando a fila é processada.

## O que a API faz

- Cadastra, lista, atualiza e remove usuários.
- Cadastra, lista, atualiza e remove categorias.
- Cadastra, lista, atualiza e remove produtos.
- Persiste os dados com TypeORM; usa SQLite na execução local e PostgreSQL no Docker Compose.
- Criptografa a senha dos usuários com bcrypt.
- Enfileira um e-mail de boas-vindas no Redis ao cadastrar um usuário.
- Processa os e-mails pendentes sob demanda pelo comando `npm run queue:mail`.
- Disponibiliza o painel Bull Board em `/admin/queues` para acompanhar a fila.
- Disponibiliza documentação Swagger em `/docs`.

## Stack

- **Node.js** e **TypeScript**
- **Express** para a API HTTP e **CORS** para habilitar requisições cross-origin
- **TypeORM** para entidades, repositórios e migrations
- **SQLite** local e **PostgreSQL** no Docker Compose
- **bcrypt** para criptografia de senhas
- **Nodemailer** e **Mailtrap** para envio de e-mail
- **Jest** para testes
- **Swagger UI** para documentação em `/docs`
- **Bull** e **Redis** para enfileirar e processar e-mails
- **Bull Board** para acompanhar o estado da fila

## Estrutura do projeto

```text
.
├── src/
│   ├── database/
│   │   ├── database.sqlite         # Banco SQLite usado pelo projeto
│   │   ├── migrations/             # Migrations do TypeORM
│   │   ├── seeders/
│   │   │   └── UserSeeder.ts       # Cria usuários de demonstração e enfileira boas-vindas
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
│   │   ├── IMailQueueProvider.ts   # Contrato para enfileirar mensagens
│   │   └── implementations/
│   │       ├── BullMailQueueProvider.ts
│   │       └── MailtrapProvider.ts
│   ├── queues/
│   │   ├── mailQueue.ts            # Fila Bull no Redis
│   │   └── processMailQueue.ts     # Processador executado pelo comando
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
- Painel da fila: `http://localhost:3333/admin/queues`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

### Swagger UI

A interface Swagger lista os endpoints disponíveis para usuários, categorias e produtos:

![Swagger UI com os endpoints de usuários, categorias e produtos](screenshots/screenshot_swagger_node_send_mails_1.png)

![Swagger UI com os endpoints de categorias e produtos](screenshots/screenshot_swagger_node_send_mails_0.png)

Com os serviços em execução, abra um shell no container da aplicação para rodar comandos manualmente:

```bash
docker compose exec app bash
# ou
docker compose exec app sh
```

Saia do shell com `exit`. Os comandos também podem ser executados sem abrir uma sessão interativa, por exemplo `docker compose exec app npm run queue:mail`.

Após cadastrar usuários pela API, processe os e-mails pendentes com:

```bash
docker compose exec app npm run queue:mail
```

Para criar os usuários de demonstração e processar os e-mails em seguida:

```bash
docker compose exec app npm run seed:users-and-send-mail
```

O seeder cria três usuários de demonstração, ignora os que já existem e enfileira uma mensagem de boas-vindas para cada novo usuário. Para apenas popular os usuários e deixar os e-mails pendentes, execute `docker compose exec app npm run seed:users`.

O painel Bull Board permite acompanhar os e-mails na fila:

![Painel Bull Board acompanhando o processamento de um e-mail](screenshots/bull_dashboard.png)

Também é possível executar `npm run queue:mail` na máquina host, com Redis acessível em `REDIS_HOST` e `REDIS_PORT` no `.env`.

Os dados do PostgreSQL e do Redis são mantidos em volumes Docker. Para parar os serviços, use `Ctrl+C` e execute `docker compose down`. Para apagar também os dados persistidos, execute `docker compose down -v`.

## Endpoint

Todas as rotas são públicas e recebem ou retornam JSON.

### Usuários

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/users` | Lista os usuários |
| `POST` | `/users` | Cadastra um usuário e enfileira o e-mail de boas-vindas |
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

## Testes e build

Execute os testes unitários e compile o projeto com:

```bash
npm test
npm run build
```

Os testes não precisam de Docker ou Redis: dependências externas são substituídas por mocks. O build TypeScript gera os arquivos em `build/`.

O GitHub Actions executa `npm ci`, os testes e o build em Node.js 20 a cada push e pull request.

## Decisões técnicas

- `Create`, `Update`, `Destroy` e `List` estão organizados como casos de uso independentes da implementação HTTP.
- Controllers concentram a leitura da requisição e a resposta, mantendo a regra de negócio nos use cases.
- Repositórios são abstraídos por interfaces, permitindo trocar a implementação sem alterar o use case.
- A entidade `User` usa UUID, valida duplicidade por e-mail e aplica hash à senha antes de persistir.
- O cadastro persiste o usuário e depois enfileira a mensagem no Redis; o envio SMTP acontece quando o comando `npm run queue:mail` é executado.
- Se a conexão com Redis falhar após persistir o usuário, a requisição de cadastro pode retornar erro embora o usuário já tenha sido criado.
- `MailtrapProvider` usa diretamente `smtp.mailtrap.io` na porta `2525`.
- A fila tenta processar cada e-mail até três vezes, com espera exponencial entre tentativas; jobs concluídos são removidos. Jobs que esgotam as tentativas permanecem no Redis como falhos e não são incluídos automaticamente em execuções futuras do comando.
