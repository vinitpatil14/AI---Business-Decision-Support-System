# AuraDecide AI - Production Deployment Guide

Follow these steps to deploy AuraDecide AI to live cloud services for production:

---

## 💾 Step 1: Set Up Cloud Database (Supabase PostgreSQL)

AuraDecide uses Prisma, making it easy to switch from development (SQLite) to production (PostgreSQL):

1. Register a free account at [Supabase](https://supabase.com).
2. Create a new project. Set a secure database password.
3. Go to **Project Settings** -> **Database** -> **Connection String** and copy the **URI** (Transaction Mode, port `6543` or Session Mode, port `5432`).
4. In your production environment variables (on Render/Railway), set `DATABASE_URL` to this Supabase URI string:
   `DATABASE_URL="postgresql://postgres:[password]@db.[id].supabase.co:6543/postgres?pgbouncer=true"`

---

## 🧠 Step 2: Deploy Backend API (Render / Railway)

1. Upload the code repository to a private GitHub repository.
2. Register a free account at [Render](https://render.com).
3. Create a new **Web Service** and connect your GitHub repository.
4. Set the following parameters:
   - **Environment**: `Node`
   - **Build Command**: `npm install && npx prisma generate`
   - **Start Command**: `node server.js`
5. Go to **Advanced** -> **Environment Variables** and add:
   - `PORT` = `5000`
   - `DATABASE_URL` = *(Your Supabase connection URI from Step 1)*
   - `JWT_SECRET` = *(A secure random string like `aura-decide-prod-key-987654321`)*
   - `OLLAMA_URL` = `http://localhost:11434` *(If you deploy a local server with Ollama, otherwise the API falls back gracefully to the rule-based decision engine)*
6. Deploy the service. Copy the generated live URL (e.g. `https://auradecide-api.onrender.com`).

---

## 🎨 Step 3: Deploy Frontend Client (Vercel / Netlify)

1. Register a free account at [Vercel](https://vercel.com).
2. Create a new project, select the same GitHub repository, and choose the `frontend` folder as the root directory.
3. Vercel automatically detects the **Vite** configuration.
4. Add the following **Environment Variable** under project settings:
   - `VITE_API_URL` = *(Your live Render Backend API URL from Step 2, e.g. `https://auradecide-api.onrender.com`)*
5. Click **Deploy**.
6. Access your live website link!

---

## 🔄 How to Push Database Migrations Live

Once your backend environment variables are set up locally or in your CI pipeline, run this command in the `backend` folder to build all 16 tables inside your Supabase cloud database:
```bash
npx prisma db push
```
To seed the cloud database with default profiles (Admin, Manager, Staff):
```bash
npx prisma db seed
```
