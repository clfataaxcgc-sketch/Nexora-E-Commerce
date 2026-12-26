# Deployment guide

Two paths, pick one:

## Option A — Docker Compose (any VPS: DigitalOcean, Linode, EC2, etc.)

1. On the server, clone/copy this repo and fill in real values:
   ```bash
   cp server/.env.example server/.env
   # edit server/.env — MONGO_URI can stay as the docker-compose default
   # (mongodb://mongo:27017/electronics_ecommerce) unless you're using
   # a hosted MongoDB Atlas cluster instead of the bundled mongo container
   ```
2. Build the client's `VITE_API_BASE_URL` to point at wherever the API
   will actually be reachable (your domain, not localhost) — Vite bakes
   env vars in at build time, so set this before building:
   ```bash
   cd client && cp .env.example .env
   # edit client/.env — VITE_API_BASE_URL=https://api.yourdomain.com/api
   cd ..
   ```
3. Bring the stack up:
   ```bash
   docker compose up -d --build
   ```
   This starts MongoDB, the API (port 5000), and the client served by
   nginx (port 80).
4. Put a reverse proxy (nginx, Caddy, or your cloud provider's load
   balancer) in front with TLS — Let's Encrypt via Caddy is the least
   config for a single VPS.
5. Update `FRONTEND_URL` / `BACKEND_URL` in `server/.env` to your real
   domains (CORS depends on `FRONTEND_URL` matching exactly).

To update after a code change: `docker compose up -d --build`.

## Option B — Managed hosting (less ops, still production-viable)

- **Frontend** → Vercel or Netlify. Point either at `client/`, build
  command `npm run build`, output `dist/`. Set `VITE_*` env vars in
  their dashboard.
- **Backend** → Render, Railway, or Fly.io. Point at `server/`, start
  command `node server.js`. Set all `server/.env.example` vars in
  their dashboard (never commit real values).
- **Database** → MongoDB Atlas free/shared tier. Use the connection
  string it gives you as `MONGO_URI`.
- **Images** → Cloudinary (already wired in `server/config/cloudinary.js`).
- **Payments** → Stripe dashboard → get live keys, and register the
  webhook endpoint (`https://api.yourdomain.com/api/payments/webhook`)
  under Developers → Webhooks, subscribed to `payment_intent.succeeded`.

## Before going live — checklist

- [ ] Real, unique `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` / `COOKIE_SECRET`
      (long random strings — `openssl rand -hex 32` works well)
- [ ] `NODE_ENV=production` on the server
- [ ] `FRONTEND_URL` set to your real frontend domain (CORS + cookie scoping depend on it)
- [ ] MongoDB has authentication enabled (Atlas does this by default; a
      self-hosted `mongo` container in Compose does not out of the box)
- [ ] Stripe: swap `sk_test_...` for `sk_live_...` and set up the live webhook
- [ ] Cloudinary: real `CLOUDINARY_*` values
- [ ] SMTP: real values, or email verification/reset will silently no-op
      (requests still succeed; the email just won't send — see server README)
- [ ] Promote your own account to `role: "admin"` directly in the database
      (see server README) — there's intentionally no public "become admin" endpoint
- [ ] HTTPS everywhere (required for Secure cookies to actually be sent by browsers)
