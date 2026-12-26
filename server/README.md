# Electronics E-commerce — Backend (Phase 1)

## Setup

```bash
cd server
npm install
cp .env.example .env
# fill in real values in .env (at minimum MONGO_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET)
npm run dev
```

Server runs on `http://localhost:5000` by default.

## API endpoints

Full resource list — see each `routes/*.routes.js` file for exact paths and
required roles:

| Resource | Base path | Notes |
|---|---|---|
| Auth | `/api/auth` | register, login, refresh, logout, me, verify-email, forgot/reset password |
| Products | `/api/products` | list/detail public; create/update/delete admin-only; `/admin/all` for inventory table |
| Reviews | `/api/products/:productId/reviews` | verified-purchase required to post |
| Categories | `/api/categories` | public read, admin write |
| Brands | `/api/brands` | public read, admin write |
| Cart | `/api/cart` | per-user, server-computed totals + coupon |
| Wishlist | `/api/wishlist` | per-user |
| Addresses | `/api/addresses` | per-user saved addresses |
| Orders | `/api/orders` | create from cart (transactional), track, cancel; admin list/status update |
| Coupons | `/api/coupons` | admin management (validation happens via `/api/cart/coupon`) |
| Dashboard | `/api/dashboard/stats` | admin-only aggregated stats |
| Users | `/api/users` | self: update profile / avatar; admin: list, change role, activate/deactivate |
| Payments | `/api/payments` | Stripe PaymentIntent + webhook (needs real `STRIPE_SECRET_KEY`) |
| Uploads | `/api/uploads/products` | Cloudinary image upload (needs real `CLOUDINARY_*` keys) |
| Notifications | `/api/notifications` | per-user, created automatically on order events |
| Health | `/api/health` | uptime check |

Every response follows the same envelope:

```json
{ "success": true, "message": "...", "data": { } }
```

### What needs real credentials before it works

- **Stripe** (`/api/payments/*`) — set `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET`. Orders paid by card are only marked paid after the server independently verifies the PaymentIntent with Stripe (status, owner, and amount) — the client's word alone is never trusted.
- **Cloudinary** (`/api/uploads/*`, avatar upload) — set `CLOUDINARY_*`
- **Email** (verify-email, forgot/reset password) — set `SMTP_*`. Registration and login still work without it; only the email itself won't send (a warning is logged instead of failing the request).

## Architecture

```
config/       env + DB connection
controllers/  request handlers (thin, delegate to models)
middleware/   auth, authorization, validation, error handling
models/       Mongoose schemas
routes/       route definitions per resource
utils/        ApiError, ApiResponse, token helpers
validators/   express-validator rule sets
```

Every response follows the same envelope:

```json
{ "success": true, "message": "...", "data": { } }
```

## Creating the first admin user

There's no public "become admin" endpoint (by design). For Phase 1, register
a normal account, then flip its role directly in MongoDB:

```js
db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

A proper admin-management flow is planned for the Admin Dashboard phase.
