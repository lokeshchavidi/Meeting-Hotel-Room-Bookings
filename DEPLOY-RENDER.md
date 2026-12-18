# Deploy Steins on Render (free) — you stay logged in

**Do not share your Render password with anyone (including AI).**  
Deploy while signed into [https://dashboard.render.com](https://dashboard.render.com).

---

## A. One-time: push this repo to GitHub

```bash
git add .
git commit -m "Prepare Render production config"
git push
```

---

## B. Create free Postgres

1. Dashboard → **New** → **PostgreSQL**
2. Name: `steins-db` · Plan: **Free**
3. Create → open DB → copy **Internal Database URL**  
   (looks like `postgres://...`)

---

## C. Deploy backend (Web Service)

1. **New** → **Web Service** → connect your GitHub repo  
2. Settings:

| Field | Value |
|--------|--------|
| Name | `steins-api` |
| Root Directory | `backend` |
| Runtime | Java |
| Build Command | `mvn -DskipTests clean package` |
| Start Command | `java -Dserver.port=$PORT -jar target/meeting-room-booking-1.0.0.jar` |
| Plan | Free |

3. **Environment** variables:

| Key | Value |
|-----|--------|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `DATABASE_URL` | paste Internal Database URL from step B |
| `APP_JWT_SECRET` | any long random string (20+ chars) |
| `APP_CORS_ORIGINS` | leave blank for now — fill after frontend URL exists |

4. **Create Web Service** → wait until live  
5. Copy API URL, e.g. `https://steins-api.onrender.com`  
6. Test: `https://steins-api.onrender.com/api/rooms`

---

## D. Deploy frontend (Static Site)

1. **New** → **Static Site** → same repo  
2. Settings:

| Field | Value |
|--------|--------|
| Name | `steins-frontend` |
| Root Directory | `frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

3. **Environment**:

| Key | Value |
|-----|--------|
| `VITE_API_BASE_URL` | `https://steins-api.onrender.com/api` ← your real API URL |

4. Create → copy frontend URL, e.g. `https://steins-frontend.onrender.com`

---

## E. Connect CORS

1. Open **steins-api** → Environment  
2. Set:

`APP_CORS_ORIGINS` = `https://steins-frontend.onrender.com`

3. Save → service redeploys  

Open the frontend URL and register / login.

### Demo logins (seeded on first boot)
- Admin: `admin@steins.hotel` / `admin123`
- Guest: `guest@steins.hotel` / `guest123`

---

## Free tier notes

- First request after idle can take ~30–60 seconds (sleep).
- Free Postgres expires after ~30 days unless upgraded.
- Never commit `backend/target/` or passwords.
