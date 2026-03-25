# 🍔 Code Burger — Guia de Deploy Completo

**Stack:** Node.js + Express | PostgreSQL (Supabase) | MongoDB (Atlas) | Render | Vercel

---

## 📋 Visão Geral

```
Frontend (React)  →  Vercel
Backend (Node.js) →  Render
PostgreSQL        →  Supabase  (Users, Products, Categories)
MongoDB           →  Atlas     (Orders)
```

---

## 1️⃣ PostgreSQL no Supabase

### Criar o banco

1. Acesse [supabase.com](https://supabase.com) → **New Project**
2. Preencha:
   - **Name:** `code-burger`
   - **Database Password:** anote essa senha!
   - **Region:** South America (São Paulo)
3. Aguarde o projeto criar (~2 min)

### Pegar a Connection String

1. No painel do Supabase → **Settings** (engrenagem) → **Database**
2. Role até **Connection string** → selecione **URI**
3. Copie a string — vai parecer com:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxx.supabase.co:5432/postgres
   ```
4. **Substitua `[YOUR-PASSWORD]`** pela senha que você definiu
5. Guarde essa string — será o valor de `DATABASE_URL`

### Liberar conexão externa (importante!)

1. Supabase → **Settings** → **Database** → role até **Connection Pooling**
2. Certifique-se de que **Connection Pooling** está habilitado
3. Em **Settings** → **API** → copie também a `anon key` (para referência futura)

> ⚠️ As migrations serão rodadas automaticamente pelo Render no primeiro deploy.

---

## 2️⃣ MongoDB no Atlas

### Criar o cluster

1. Acesse [mongodb.com/atlas](https://www.mongodb.com/atlas) → **Build a Cluster**
2. Escolha **Free (M0)**
3. **Provider:** AWS | **Region:** São Paulo (sa-east-1) ou mais próximo
4. **Cluster Name:** `code-burger`
5. Clique **Create Deployment**

### Criar usuário do banco

1. Na tela seguinte: **Username:** `codeburger` | **Password:** gere uma senha forte → copie!
2. Clique **Create Database User**

### Liberar acesso de qualquer IP

1. Em **Network Access** → **Add IP Address**
2. Clique **Allow Access from Anywhere** → `0.0.0.0/0`
3. Clique **Confirm**

> Isso é necessário porque o Render usa IPs dinâmicos.

### Pegar a Connection String

1. **Database** → **Connect** → **Drivers**
2. Selecione **Node.js** versão **5.5 or later**
3. Copie a string — vai parecer com:
   ```
   mongodb+srv://codeburger:<password>@code-burger.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. **Substitua `<password>`** pela senha do usuário
5. **Adicione o nome do banco** antes do `?`:
   ```
   mongodb+srv://codeburger:SUA_SENHA@code-burger.xxxxx.mongodb.net/codeburger?retryWrites=true&w=majority
   ```
6. Guarde essa string — será o valor de `MONGODB_URL`

---

## 3️⃣ Backend no Render

### Subir código para o GitHub

```bash
# Na pasta do backend (code-burger-backend)
git init
git add .
git commit -m "feat: initial commit with deploy configs"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/code-burger-backend.git
git push -u origin main
```

### Criar o Web Service no Render

1. Acesse [render.com](https://render.com) → **New** → **Web Service**
2. Conecte sua conta GitHub e selecione o repositório `code-burger-backend`
3. Configure:
   - **Name:** `code-burger-api`
   - **Region:** Oregon (US West) ou mais próximo
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `npm install && npm run build && npm run db:migrate`
   - **Start Command:** `npm start`
   - **Plan:** Free

### Configurar variáveis de ambiente

Na seção **Environment Variables**, adicione:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | `postgresql://postgres:SENHA@db.XXXX.supabase.co:5432/postgres` |
| `DATABASE_SSL` | `true` |
| `MONGODB_URL` | `mongodb+srv://codeburger:SENHA@cluster.xxxxx.mongodb.net/codeburger?retryWrites=true&w=majority` |
| `JWT_SECRET` | qualquer string longa e aleatória (ex: `minha_chave_super_secreta_2024`) |
| `JWT_EXPIRES_IN` | `5d` |
| `APP_URL` | deixe **vazio por agora** — preencha depois com a URL gerada |
| `CORS_ORIGIN` | deixe **vazio por agora** — preencha depois com a URL da Vercel |

4. Clique **Create Web Service**
5. Aguarde o build (5–10 min na primeira vez)
6. Anote a URL gerada: `https://code-burger-api.onrender.com`

### Atualizar APP_URL e CORS_ORIGIN

Após o deploy:
1. Render → seu serviço → **Environment**
2. Atualize `APP_URL` → `https://code-burger-api.onrender.com`
3. Atualize `CORS_ORIGIN` → `https://seu-frontend.vercel.app` *(preencha após deploy na Vercel)*
4. Clique **Save Changes** — o Render vai fazer redeploy automaticamente

---

## 4️⃣ Frontend na Vercel

### Subir código para o GitHub

```bash
# Na pasta do frontend (code-burger-frontend)
git init
git add .
git commit -m "feat: initial commit with deploy configs"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/code-burger-frontend.git
git push -u origin main
```

### Deploy na Vercel

1. Acesse [vercel.com](https://vercel.com) → **New Project**
2. **Import** o repositório `code-burger-frontend`
3. Configure:
   - **Framework Preset:** Create React App
   - **Root Directory:** `.` (raiz)
   - **Build Command:** `npm run build`
   - **Output Directory:** `build`

### Configurar variável de ambiente

Em **Environment Variables** antes de fazer deploy:

| Key | Value |
|-----|-------|
| `REACT_APP_API_URL` | `https://code-burger-api.onrender.com` |

4. Clique **Deploy**
5. Aguarde (2–3 min)
6. Anote a URL: `https://code-burger-interface.vercel.app`

### Atualizar CORS no backend

Agora que tem a URL da Vercel:
1. Render → seu serviço → **Environment**
2. Atualize `CORS_ORIGIN` → `https://code-burger-interface.vercel.app`
3. **Save Changes**

---

## 5️⃣ Verificar o Deploy

### Testar o backend

Abra no browser ou use o curl:

```bash
# Health check — deve retornar 404 (sem rota /) — significa que o servidor está no ar
curl https://code-burger-api.onrender.com

# Criar um usuário admin para teste
curl -X POST https://code-burger-api.onrender.com/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@codeburger.com","password":"123456","admin":true}'

# Fazer login
curl -X POST https://code-burger-api.onrender.com/sessions \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@codeburger.com","password":"123456"}'
```

### Testar o frontend

1. Acesse `https://seu-frontend.vercel.app`
2. Registre um usuário
3. Faça login
4. Crie uma categoria e um produto

---

## ⚠️ Avisos Importantes

### Free Tier do Render
- O serviço **hiberna após 15 min** sem uso
- O primeiro request após hibernação demora ~30s para acordar
- Para evitar, use um serviço de ping como [cron-job.org](https://cron-job.org) apontando para `https://code-burger-api.onrender.com` a cada 10 min

### Upload de imagens
- O Render free tier tem **sistema de arquivos efêmero** — os arquivos enviados são **apagados a cada deploy/restart**
- Para produção real, configure um bucket S3 ou Cloudinary
- Para testes, funciona normalmente

### Supabase Free Tier
- Projetos inativos por **7 dias são pausados** automaticamente
- Reative em: Supabase → seu projeto → **Restore project**

---

## 🔧 Comandos Úteis (local)

```bash
# Backend — rodar localmente
cp .env.example .env    # copie e preencha com seus dados
npm install
npm run db:migrate      # cria as tabelas
npm run dev             # inicia em modo desenvolvimento

# Frontend — rodar localmente
cp .env.example .env.local    # copie e preencha
npm install
npm start
```
