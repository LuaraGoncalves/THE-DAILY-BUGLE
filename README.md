# The Daily Bugle

The Daily Bugle e um jornal digital interativo feito com **FastAPI**, **Next.js** e **MySQL**. O projeto traz uma experiencia de jornal classico com noticias, chatbot, cadastro de usuarios, assinatura digital e jogos.

## Funcionalidades

- Capa em estilo jornal classico
- Carrossel de manchetes
- Timeline de noticias
- Timeline com filtro por editoria e busca por termo livre
- Chatbot Redator-Chefe
- Cadastro, login e verificacao por codigo (expira em 15 min, limite de tentativas)
- Pagina de planos de assinatura (demonstrativa, sem cobranca)
- Jogos do dia: quiz, enigma, logica, tirinha e palavras cruzadas
- Indicadores de clima e cambio
- Backend pronto para rodar com Docker e MySQL

## Tecnologias

### Backend

- Python
- FastAPI
- SQLAlchemy
- MySQL
- BeautifulSoup
- Requests
- Bcrypt

### Frontend

- Next.js
- React
- TypeScript
- CSS

### Infra

- Docker
- Docker Compose

## Como Rodar com Docker

Na raiz do projeto:

```powershell
cd C:\informative-chatbot
copy .env.example .env
docker compose up --build
```

Depois acesse:

```text
Frontend: http://localhost:3000
Backend:  http://localhost:8000
API Docs: http://localhost:8000/docs
```

Os jogos iniciais são cadastrados automaticamente quando o backend inicia. Para rodar o seed manualmente:

```powershell
docker compose exec backend python seed.py
```

Para parar tudo:

```powershell
docker compose down
```

Para apagar tambem o banco Docker:

```powershell
docker compose down -v
```

## Como Rodar Localmente sem Docker

### Backend

```powershell
cd C:\informative-chatbot\backend
..\.venv\Scripts\Activate.ps1
uvicorn main:app --reload
```

### Frontend

```powershell
cd C:\informative-chatbot\frontend-next
npm install
npm run dev
```

## Variaveis de Ambiente

Arquivo `.env` da raiz, usado pelo Docker:

```env
MYSQL_DATABASE=bugle_db
MYSQL_USER=daily_bugle
MYSQL_PASSWORD=daily_bugle_password
MYSQL_ROOT_PASSWORD=daily_bugle_root_password

DATABASE_URL=mysql+pymysql://daily_bugle:daily_bugle_password@db:3306/bugle_db
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

EMAIL_API_KEY=sua_chave_de_api_aqui
EMAIL_FROM=onboarding@resend.dev
```

Em producao, troque:

- `MYSQL_PASSWORD`
- `MYSQL_ROOT_PASSWORD`
- `DATABASE_URL`
- `CORS_ORIGINS`
- `NEXT_PUBLIC_API_BASE_URL`
- `EMAIL_API_KEY`
- `EMAIL_FROM`

## Rotas Principais

```text
GET    /
GET    /health
POST   /chat
GET    /history
DELETE /history
GET    /news/carousel
GET    /news/teletype
GET    /news/all
GET    /news/search?q=termo
GET    /games/daily
POST   /games/check
GET    /games/comic
POST   /register
POST   /verify
POST   /login
POST   /subscribe
```

## Arquitetura

### Backend (FastAPI) — em camadas

Cada camada só conversa com a de baixo: as **rotas** tratam HTTP, os **services**
guardam as regras de negócio e o **core** concentra configuração, banco e log.

```text
backend/
├── main.py                  # entrada: `uvicorn main:app`
├── seed.py                  # atalho: `python seed.py`
├── app/
│   ├── main.py              # monta a aplicação (middlewares, erros, rotas)
│   ├── core/                # config (.env), banco, log, segurança, erros
│   ├── models/              # tabelas do SQLAlchemy
│   ├── schemas/             # formatos de entrada/saída da API (Pydantic)
│   ├── services/            # regras de negócio, sem nada de HTTP
│   │   ├── auth.py          # cadastro em duas etapas e login
│   │   ├── verification.py  # códigos pendentes (expiração, tentativas)
│   │   ├── email.py         # envio via Resend (ou código no terminal)
│   │   ├── games.py         # jogos do dia e correção das respostas
│   │   ├── comic.py         # tirinha do XKCD
│   │   ├── chat/            # interpretação das mensagens e histórico
│   │   └── news/            # fontes, raspagem, busca e cache
│   ├── api/
│   │   ├── deps.py          # dependências (cookie anônimo do chat)
│   │   └── routes/          # um arquivo por grupo de rotas
│   └── data/seed.py         # conteúdo inicial dos jogos
└── tests/                   # testes com pytest (sem internet, banco em memória)
```

Para rodar os testes:

```powershell
cd backend
pip install -r requirements-dev.txt
pytest
```

### Frontend (Next.js) — por funcionalidade

```text
frontend-next/src/
├── app/                # páginas: só montam as peças
├── features/           # cada funcionalidade com seus componentes e hooks
│   ├── auth/           # login, cadastro e leitor logado
│   ├── chat/           # Redator-Chefe
│   ├── news/           # manchetes, teletipo, timeline, indicadores
│   ├── frontpage/      # colunas da capa
│   ├── games/          # enigma, lógica, quiz, cruzadas, tirinha
│   └── subscription/   # planos
├── components/         # peças genéricas (cabeçalho, rodapé, esqueletos)
├── lib/
│   ├── api/            # cliente HTTP, tipos e uma função por endpoint
│   └── useRequest.ts   # estado padrão de requisições
└── styles/             # CSS dividido por área (tokens.css tem as cores e fontes)
```

## Observacoes

O projeto busca noticias de fontes externas. Por isso, os resultados podem mudar conforme disponibilidade dos sites e do Google News.

Quando `EMAIL_API_KEY` nao esta configurada, o backend simula o envio de e-mail e mostra o codigo no terminal.
