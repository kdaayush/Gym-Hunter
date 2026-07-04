# 🚀 Gym Hunter — Deployment Guide

## Architecture Overview

```
┌──────────────────────────────────────────────┐
│              Your VPS (Port 80)              │
│                                              │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐ │
│  │ Frontend  │──▶│ Backend  │──▶│ Postgres │ │
│  │  (Nginx)  │   │ (Spring) │   │   (DB)   │ │
│  │  :80      │   │  :8080   │   │  :5432   │ │
│  └──────────┘   └──────────┘   └──────────┘ │
│                                              │
│  Nginx serves React build + reverse-proxies  │
│  /api/* and /uploads/* to the backend        │
└──────────────────────────────────────────────┘
```

---

## Prerequisites

- A VPS / cloud server (Ubuntu 22.04+ recommended)
  - Minimum: 1 vCPU, 2 GB RAM, 20 GB disk
  - Providers: DigitalOcean ($6/mo), Hetzner (€4/mo), AWS EC2, etc.
- **Docker** and **Docker Compose** installed on the server
- A domain name (optional but recommended for SSL)

---

## Step 1: Install Docker on Your Server

```bash
# SSH into your server
ssh root@your-server-ip

# Install Docker (Ubuntu)
curl -fsSL https://get.docker.com | sh

# Verify
docker --version
docker compose version
```

---

## Step 2: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/gym-hunter.git
cd gym-hunter
```

---

## Step 3: Configure Environment Variables

```bash
# Copy the example env file
cp .env.example .env

# Edit with your real values
nano .env
```

**Required changes in `.env`:**

| Variable | What to set |
|---|---|
| `POSTGRES_PASSWORD` | A strong random password (e.g. `openssl rand -base64 32`) |
| `JWT_SECRET` | A long random string (e.g. `openssl rand -base64 64`) |
| `CORS_ALLOWED_ORIGINS` | Your domain: `https://gymhunter.yourdomain.com` |
| `APP_PORT` | `80` (default) or `3000` if using a reverse proxy |

---

## Step 4: Build & Launch

```bash
# Build all containers and start in detached mode
docker compose up -d --build
```

This will:
1. Build the Spring Boot backend JAR (multi-stage Docker build)
2. Build the React frontend (Vite → Nginx)
3. Start PostgreSQL, wait for it to be healthy
4. Start the backend (auto-creates DB tables via Hibernate)
5. Start the frontend on port 80

**First build takes ~3-5 minutes.** Subsequent builds are faster due to Docker layer caching.

---

## Step 5: Verify Everything Works

```bash
# Check all containers are running
docker compose ps

# Check logs
docker compose logs -f backend    # Backend logs
docker compose logs -f frontend   # Nginx logs
docker compose logs -f postgres   # Database logs

# Test the API
curl http://localhost/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@test.com","password":"Password123!"}'
```

Visit `http://your-server-ip` in your browser — you should see Gym Hunter! 🎮

---

## Step 6: Add a Domain + SSL (Recommended)

### Option A: Caddy (Easiest — automatic HTTPS)

```bash
# Install Caddy on the host
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https
curl -1sLf 'https://dl.cloudapp.net/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudapp.net/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update && sudo apt install caddy
```

Create `/etc/caddy/Caddyfile`:
```
gymhunter.yourdomain.com {
    reverse_proxy localhost:80
}
```

Then change `APP_PORT=3000` in `.env`, restart the app, and start Caddy:
```bash
docker compose down && docker compose up -d
sudo systemctl restart caddy
```

Caddy will auto-provision Let's Encrypt SSL certificates.

### Option B: Nginx + Certbot

```bash
sudo apt install nginx certbot python3-certbot-nginx

# Create /etc/nginx/sites-available/gymhunter
sudo nano /etc/nginx/sites-available/gymhunter
```

```nginx
server {
    server_name gymhunter.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 10M;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/gymhunter /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Get SSL cert
sudo certbot --nginx -d gymhunter.yourdomain.com
```

---

## Common Operations

### Update the App

```bash
cd gym-hunter
git pull
docker compose up -d --build
```

### View Logs

```bash
docker compose logs -f              # All services
docker compose logs -f backend      # Backend only
docker compose logs --tail=100      # Last 100 lines
```

### Restart a Single Service

```bash
docker compose restart backend
```

### Back Up the Database

```bash
docker compose exec postgres pg_dump -U hunter gymhunter > backup_$(date +%Y%m%d).sql
```

### Restore from Backup

```bash
cat backup_20260704.sql | docker compose exec -T postgres psql -U hunter gymhunter
```

### Stop Everything

```bash
docker compose down          # Stop containers (data preserved in volumes)
docker compose down -v       # Stop AND delete volumes (⚠️ destroys database!)
```

---

## Troubleshooting

| Issue | Fix |
|---|---|
| Backend can't connect to DB | Check `docker compose logs postgres` — it might still be starting. The healthcheck should handle this. |
| CORS errors in browser | Make sure `CORS_ALLOWED_ORIGINS` in `.env` matches your exact domain (including `https://`) |
| Port 80 already in use | Change `APP_PORT=3000` in `.env` and use a host-level reverse proxy |
| Out of memory during build | Use `docker compose build --no-cache backend` on a machine with ≥2GB RAM |
| Database tables not created | Check `docker compose logs backend` — Hibernate auto-creates on first startup |

---

## Local Development (unchanged)

For local development, nothing changes — no Docker needed:

```bash
# Terminal 1: Start only the database
docker compose up postgres -d

# Terminal 2: Start backend
./gradlew :backend:bootRun

# Terminal 3: Start frontend
cd frontend && npm run dev
```

The frontend will use `http://localhost:8080/api` (from `.env.development`) and the backend connects to `localhost:5432` (from `application.yml` defaults).
