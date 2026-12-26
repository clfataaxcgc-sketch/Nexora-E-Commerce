# Nexora E-Commerce — API Documentation

## Base URL

Local backend default: `http://localhost:5000`; API prefix: `/api`. For deployment, replace the host with the actual backend URL. This route reference is based on `server/routes/*.routes.js`. Check controllers and validators for exact request fields and response behavior.

**Access labels:** Public = no `protect` middleware in route definition; Authenticated = `protect`; Admin = `protect` plus `authorize('admin')`.

## Health
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |

## Authentication — `/api/auth`
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/refresh` | Refresh flow | Refresh session/token |
| POST | `/api/auth/logout` | Authenticated | Logout |
| GET | `/api/auth/me` | Authenticated | Current user |
| GET | `/api/auth/verify-email/:token` | Public | Verify email |
| POST | `/api/auth/forgot-password` | Public | Request password reset |
| POST | `/api/auth/reset-password/:token` | Public | Reset password |

## Products — `/api/products`
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/products` | Public | List/search/filter products |
| GET | `/api/products/admin/all` | Admin | Admin product list |
| GET | `/api/products/:idOrSlug` | Public | Product details |
| POST | `/api/products` | Admin | Create product |
| PATCH | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |

## Reviews — `/api/products/:productId/reviews`
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/products/:productId/reviews` | Public | List reviews |
| POST | `/api/products/:productId/reviews` | Authenticated | Create review |
| DELETE | `/api/products/:productId/reviews/:reviewId` | Authenticated | Delete review |

## Categories — `/api/categories`
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/categories` | Public | List |
| GET | `/api/categories/:slug` | Public | Get one |
| POST | `/api/categories` | Admin | Create |
| PATCH | `/api/categories/:id` | Admin | Update |
| DELETE | `/api/categories/:id` | Admin | Delete |

## Brands — `/api/brands`
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/brands` | Public | List |
| GET | `/api/brands/:slug` | Public | Get one |
| POST | `/api/brands` | Admin | Create |
| PATCH | `/api/brands/:id` | Admin | Update |
| DELETE | `/api/brands/:id` | Admin | Delete |

## Cart — `/api/cart` (all authenticated)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/cart` | Authenticated | Get cart |
| POST | `/api/cart/items` | Authenticated | Add item |
| PATCH | `/api/cart/items/:productId` | Authenticated | Update quantity |
| DELETE | `/api/cart/items/:productId` | Authenticated | Remove item |
| POST | `/api/cart/coupon` | Authenticated | Apply coupon |
| DELETE | `/api/cart/coupon` | Authenticated | Remove coupon |
| DELETE | `/api/cart` | Authenticated | Clear cart |

## Wishlist — `/api/wishlist` (all authenticated)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/wishlist` | Authenticated | Get wishlist |
| POST | `/api/wishlist/:productId` | Authenticated | Add product |
| DELETE | `/api/wishlist/:productId` | Authenticated | Remove product |

## Addresses — `/api/addresses` (all authenticated)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/addresses` | Authenticated | List addresses |
| POST | `/api/addresses` | Authenticated | Create address |
| PATCH | `/api/addresses/:id` | Authenticated | Update address |
| DELETE | `/api/addresses/:id` | Authenticated | Delete address |

## Orders — `/api/orders` (all authenticated; some admin-only)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/orders` | Authenticated | Create order |
| GET | `/api/orders/mine` | Authenticated | Current user's orders |
| GET | `/api/orders` | Admin | All orders |
| GET | `/api/orders/:id` | Authenticated | Order details |
| PATCH | `/api/orders/:id/cancel` | Authenticated | Cancel order, subject to business rules |
| PATCH | `/api/orders/:id/status` | Admin | Update status |

## Coupons — `/api/coupons` (all admin-only)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/coupons` | Admin | List |
| POST | `/api/coupons` | Admin | Create |
| PATCH | `/api/coupons/:id` | Admin | Update |
| DELETE | `/api/coupons/:id` | Admin | Delete |

## Dashboard — `/api/dashboard`
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/dashboard/stats` | Admin | Dashboard statistics |

## Users — `/api/users`
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| PATCH | `/api/users/me` | Authenticated | Update own profile |
| POST | `/api/users/me/avatar` | Authenticated | Upload avatar (`avatar` multipart field) |
| GET | `/api/users` | Admin | List users |
| PATCH | `/api/users/:id/role` | Admin | Update role |
| PATCH | `/api/users/:id/status` | Admin | Toggle user status |

## Payments — `/api/payments`
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/payments/create-intent` | Authenticated | Create Stripe PaymentIntent |
| POST | `/api/payments/webhook` | Stripe signature | Stripe webhook; mounted separately in `server/app.js` |

Stripe secrets and webhook setup are required for live card payment processing. The webhook uses the raw request body for signature verification.

## Uploads — `/api/uploads`
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/uploads/products` | Admin | Upload product images (`images` multipart field, up to 6 files) |

Cloudinary credentials are required for hosted uploads.

## Notifications — `/api/notifications` (all authenticated)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/notifications` | Authenticated | List notifications |
| PATCH | `/api/notifications/:id/read` | Authenticated | Mark one read |
| PATCH | `/api/notifications/read-all` | Authenticated | Mark all read |

## Response format

The backend README documents a common success envelope:
```json
{ "success": true, "message": "Description", "data": {} }
```
Actual error status codes and response details are implemented in error middleware and controllers. Refer to those files for exact behavior.
