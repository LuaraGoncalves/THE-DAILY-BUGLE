# The Daily Bugle

The Daily Bugle é um projeto full-stack de jornal digital interativo. A aplicação simula a experiência de um jornal online com visual clássico, trazendo notícias, chatbot informativo, cadastro de usuários, fluxo de assinatura e uma área de entretenimento com jogos.

## Sobre o Projeto

O objetivo do projeto é reunir informação e interação em uma única plataforma. O usuário pode acompanhar manchetes, acessar uma timeline de notícias, conversar com um chatbot para buscar assuntos específicos e acessar jogos diários como quiz, enigmas, desafio lógico e palavras cruzadas.

## Funcionalidades

- Página inicial com visual de jornal clássico
- Carrossel de manchetes
- Feed de notícias em estilo timeline
- Filtro de notícias por tema
- Chatbot informativo para buscar notícias por categoria
- Cadastro e login de usuários
- Verificação de conta por código enviado por e-mail
- Fluxo de assinatura digital
- Área de entretenimento com:
  - Quiz do dia
  - Enigma do redator
  - Desafio lógico
  - Tirinha diária
  - Palavras cruzadas
- Indicadores em tempo real, como temperatura e cotação de moedas

## Tecnologias Utilizadas

### Backend

- Python
- FastAPI
- SQLAlchemy
- MySQL ou SQLite
- BeautifulSoup
- Requests
- Bcrypt

### Frontend

- Next.js
- React
- TypeScript
- CSS

## Estrutura do Projeto

```text
THE-DAILY-BUGLE/
├── backend/
│   ├── bot/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── database.py
│   ├── main.py
│   ├── scraper.py
│   ├── seed.py
│   └── requirements.txt
├── frontend-next/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   └── lib/
│   ├── package.json
│   └── next.config.ts
├── .gitignore
└── README.md
```

## Como Rodar o Projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/LuaraGoncalves/THE-DAILY-BUGLE.git
cd THE-DAILY-BUGLE
```

### 2. Configurar o backend

Entre na pasta do backend:

```bash
cd backend
```

Crie e ative um ambiente virtual:

```bash
python -m venv .venv
```

No Windows:

```bash
.venv\Scripts\activate
```

Instale as dependências:

```bash
pip install -r requirements.txt
```

Crie um arquivo `.env` com base no arquivo `.env.example`.

Exemplo usando SQLite:

```env
DATABASE_URL=sqlite:///./bugle.db
EMAIL_API_KEY=sua_chave_de_api_aqui
EMAIL_FROM=onboarding@resend.dev
```

Rode o backend:

```bash
uvicorn main:app --reload
```

A API ficará disponível em:

```text
http://localhost:8000
```

### 3. Popular os jogos no banco

Com o backend configurado, execute:

```bash
python seed.py
```

### 4. Configurar o frontend

Em outro terminal, entre na pasta do frontend:

```bash
cd frontend-next
```

Instale as dependências:

```bash
npm install
```

Rode o frontend:

```bash
npm run dev
```

O site ficará disponível em:

```text
http://localhost:3000
```

## Rotas Principais da API

```text
GET    /
GET    /health
POST   /chat
GET    /history
DELETE /history
GET    /news/carousel
GET    /news/teletype
GET    /news/all
GET    /games/daily
POST   /games/check
POST   /register
POST   /verify
POST   /login
POST   /subscribe
```

## Observações

O projeto usa raspagem de notícias em sites externos, então alguns resultados podem variar dependendo da disponibilidade dos sites consultados.

O envio de e-mail funciona em modo de desenvolvimento quando não há chave configurada, exibindo o código no terminal do backend.

## Status

Projeto em desenvolvimento.
