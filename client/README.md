# Electronics E-commerce — Frontend (Phase 1)

## Setup

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Runs on `http://localhost:5173` and expects the API at `http://localhost:5000/api`
(configurable via `VITE_API_BASE_URL`).

## What's included

- Auth: register, login, logout, silent session refresh on page load, email verification, forgot/reset password (`/verify-email/:token`, `/forgot-password`, `/reset-password/:token`)
- `ProtectedRoute` / `AdminRoute` guards (see `src/routes/`)
- Home page with a hero and a live "latest arrivals" grid
- Product list page: search, sort, pagination (`/products`)
- Product details page: gallery, specs, wishlist toggle, add to cart, reviews (`/products/:idOrSlug`)
- Cart: quantities, remove, coupon apply/remove, server-computed summary (`/cart`)
- Wishlist (`/wishlist`)
- Checkout: shipping address form, COD (live), Stripe card payment via Stripe Elements (live once `VITE_STRIPE_PUBLISHABLE_KEY` and `STRIPE_SECRET_KEY` are set) (`/checkout`)
- Orders: list + detail with status history + cancel (`/orders`, `/orders/:id`)
- Saved addresses (`/addresses`)
- Notification bell in the navbar (order/shipping/delivery updates, polls every 60s)
- Admin dashboard (`/admin`, admin-only):
  - Overview: revenue/orders/customers stats, recent orders, best sellers, low stock
  - Products: create/edit/delete
  - Orders: view + update status
  - Categories: create/delete
  - Coupons: create/delete
  - Users: change role, activate/deactivate
- Responsive navbar with cart badge, wishlist, auth-aware actions, mobile menu
- Design system: Tailwind + DaisyUI custom "datasheet" theme
  (see `tailwind.config.js` for tokens — colors, fonts)

## Architecture

```
api/            axios instance + one file per resource
context/        AuthContext, CartContext — app-wide state
routes/         route guard components
components/     reusable, presentational pieces
pages/          one component per customer-facing route
pages/admin/    admin dashboard pages (mounted under AdminLayout)
hooks/          useAuth, useCart
utils/          formatCurrency and future helpers
```

Data fetching uses TanStack Query; forms use React Hook Form; toasts use
react-hot-toast. The access token is kept in memory (not localStorage) and
refreshed via an httpOnly cookie, matching the backend's auth model.

## Making yourself an admin

Register an account, then promote it in MongoDB (see server README), then
log out and back in — the new token will carry the `admin` role and unlock
`/admin` and the "Admin" link in the navbar.
