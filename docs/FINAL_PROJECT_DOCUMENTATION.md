# Nexora E-Commerce — Final Project Documentation

## 1. Project overview

Nexora E-Commerce is a full-stack electronics e-commerce application. It provides customer shopping workflows and administrative tools for managing store data.

Repository: https://github.com/clfataaxcgc-sketch/Nexora-E-Commerce

## 2. Features documented in the repository

### Customer
- Registration, login, logout and session refresh.
- Email verification and password reset flows.
- Product browsing, search, sorting, pagination and details.
- Cart management and coupon application.
- Wishlist and saved addresses.
- Checkout, order history, order details and cancellation where permitted.
- Product reviews and order-related notifications.

### Administrator
- Dashboard statistics.
- Product management.
- Category and brand management.
- Order listing and status updates.
- Coupon management.
- User listing, role management and account status controls.
- Product image upload.

Live availability depends on environment configuration and third-party credentials.

## 3. Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| UI/forms | Tailwind CSS, DaisyUI, React Hook Form |
| Client data | Axios, TanStack Query |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT-based authentication and cookie-based refresh flow |
| Payments | Stripe integration |
| Image storage | Cloudinary integration |
| Email | Nodemailer / SMTP |
| Deployment | Docker Compose and managed-hosting guidance |

## 4. Architecture

The React frontend sends HTTP requests to the Express API under `/api`. Express routes apply validation and middleware, controllers implement request logic, and Mongoose models access MongoDB. Optional external integrations support payment, image storage and email.

See [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md).

## 5. Database design

Mongoose models include User, Product, Category, Brand, Cart, Order, Address, Review, Wishlist, Coupon and Notification. Cart items and order details include embedded subdocuments. In the current Product schema, category and brand are strings rather than ObjectId references to the separate Category and Brand collections.

See [DATABASE_ERD.md](./DATABASE_ERD.md).

## 6. API

The backend API is mounted under `/api`. Resources include authentication, products, reviews, categories, brands, cart, wishlist, addresses, orders, coupons, dashboard, users, payments, uploads and notifications.

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md). For exact request fields and response behavior, consult route, controller and validator source files.

## 7. Local installation

Requirements: Node.js 18+, npm and a local or hosted MongoDB database.

### Backend
```bash
cd server
npm install
cp .env.example .env
```
Set the required database URI and authentication secrets in `.env`, then run:
```bash
npm run dev
```
The backend README documents port 5000 as the default.

### Frontend
In a second terminal:
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
The frontend README documents port 5173 as the default. Configure `VITE_API_BASE_URL`, normally `http://localhost:5000/api` locally.

Use the repository's environment examples. Never commit real credentials.

## 8. External services

- Stripe: required for card payments and webhook verification.
- Cloudinary: required for hosted product/avatar image uploads.
- SMTP: required for outbound verification and password-reset emails.

If a provider is not configured, its dependent feature should be tested as unavailable/not configured rather than reported as successful.

## 9. Testing and QA

See [TESTING_REPORT.md](./TESTING_REPORT.md). It begins as a Not Tested checklist. Execute the tests and record actual results and evidence before claiming testing is complete.

## 10. Deployment

The repository root contains `DEPLOYMENT.md` with Docker Compose and managed-hosting instructions. Configure production environment variables, database access, CORS/frontend origin, HTTPS, payment webhooks and external services. Describe the actual deployment providers and domains used.

## 11. Screenshots and evidence

Add genuine screenshots from the running application if required:
1. Home/product listing.
2. Product details.
3. Login or registration.
4. Cart and checkout.
5. Order history/details.
6. Admin dashboard.

Do not present mock images as live application evidence.

## 12. Future improvements

Potential improvements include automated test coverage, monitoring and structured logs, production security review, accessibility and performance improvements, and full validation of third-party integrations.

## 13. Documentation index

- [Documentation Home](./README.md)
- [System Architecture](./SYSTEM_ARCHITECTURE.md)
- [Database ERD](./DATABASE_ERD.md)
- [API Documentation](./API_DOCUMENTATION.md)
- [Testing Report](./TESTING_REPORT.md)
