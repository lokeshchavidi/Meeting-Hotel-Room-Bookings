# Deploy Steins on Render (free) — Docker backend + Static frontend

**Do not share your Render password.** Deploy while signed into your own account.

Local `npm start` (root) is **only for your PC**. On Render use two services below.

---

## A. Push code (including `backend/Dockerfile`)

```bash
git add backend/Dockerfile backend/.dockerignore DEPLOY-RENDER.md
git commit -m "Add Docker deploy for Render"
git push
```

---

## B. Free Postgres

1. **New** → **PostgreSQL** → Plan **Free** → name `steins-db`
2. Open it → copy **Internal Database URL** (`postgres://...`)

---

## C. Backend — Web Service with **Docker**

1. **New** → **Web Service** → connect GitHub repo  
2. Settings:

| Field | Value |
|--------|--------|
| Name | `steins-api` |
| Language / Runtime | **Docker** |
| Root Directory | `backend` |
| Dockerfile Path | `Dockerfile` (default) |
| Docker Context | `.` (default, relative to root directory) |
| Plan | Free |

3. **Environment** variables:

| Key | Value |
|-----|--------|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `DATABASE_URL` | Internal Database URL from step B |
| `APP_JWT_SECRET` | long random string (20+ chars) |
| `APP_CORS_ORIGINS` | set after frontend exists (step D URL) |

4. Create → wait for Docker build + deploy  
5. Copy API URL, e.g. `https://steins-api.onrender.com`  
6. Test: `https://steins-api.onrender.com/api/rooms`

First Docker build on free tier can take several minutes.

---

## D. Frontend — Static Site (Node, no Docker)

1. **New** → **Static Site** → same repo  
2. Settings:

| Field | Value |
|--------|--------|
| Name | `steins-frontend` |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

3. Env:

| Key | Value |
|-----|--------|
| `VITE_API_BASE_URL` | `https://steins-api.onrender.com/api` |

4. Create → copy frontend URL  

---

## E. CORS

On **steins-api** → Environment:

`APP_CORS_ORIGINS` = `https://steins-frontend.onrender.com`

Save → wait for redeploy → open the frontend.

### Demo logins
- Admin: `admin@steins.hotel` / `admin123`
- Guest: `guest@steins.hotel` / `guest123`

---

## Do NOT do this on Render

- Root Directory empty + `npm start` / `concurrently` → fails (local-only)
- Putting secrets in git

---

## Free tier notes

- Cold start after sleep: 30–60s+
- Free Postgres ~30 days then may expire
- Docker builds are slower than native runtimes on free plan
