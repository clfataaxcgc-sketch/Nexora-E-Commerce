# Nexora E-Commerce — System Architecture

## Overview

Nexora is a MERN application. The React client communicates with an Express REST API, which uses Mongoose models to access MongoDB.

```mermaid
flowchart TD
    U[Customer or Admin Browser] --> FE[React Frontend - Vite]
    FE -->|HTTP / JSON| API[Express REST API]
    API --> MW[Security, CORS, parsing, rate limit]
    MW --> RT[Express Routes]
    RT --> AUTH[Authentication and Authorization]
    RT --> CTRL[Controllers / Business Logic]
    CTRL --> MOD[Mongoose Models]
    MOD --> DB[(MongoDB)]
    CTRL --> EXT[External Services]
    EXT --> STRIPE[Stripe]
    EXT --> CLOUD[Cloudinary]
    EXT --> SMTP[SMTP Email]
```

## Frontend

Located in `client/`. React and Vite provide the UI; React Router handles navigation. Axios is used for API requests, TanStack Query for server-state fetching, and React Hook Form for forms. The source is organized into API modules, components, context, hooks, routes and pages. The API URL is configured with `VITE_API_BASE_URL`.

## Backend

Located in `server/`, using Node.js and Express:
- `routes/`: resource endpoints under `/api`.
- `controllers/`: request handlers and business logic.
- `models/`: Mongoose schemas.
- `middleware/`: authentication, authorization, validation, uploads and error handling.
- `validators/`: request validation rules.
- `config/`: environment and database configuration.

The server connects to MongoDB before listening for requests.

## Request lifecycle

1. Browser sends an HTTP request to the configured API.
2. Express applies security headers, CORS, parsing, sanitization and API rate limiting.
3. Route-level validation and authentication/role middleware run where configured.
4. Controller performs the operation using Mongoose and configured external services.
5. API returns a JSON response.

## Security controls in source

The Express app configures Helmet, CORS with credentials, cookie parsing, MongoDB input sanitization, XSS sanitization, request body limits and API rate limiting. Protected routes use authentication and role authorization. The Stripe webhook is registered with a raw-body parser before the normal JSON parser to support signature verification.

## Integrations

- MongoDB: persistent application data.
- Stripe: PaymentIntent and webhook flow; requires Stripe secrets.
- Cloudinary: product/avatar image storage; requires Cloudinary credentials.
- SMTP/Nodemailer: outbound email; requires SMTP configuration.

## Deployment

The repository includes Docker Compose and managed-hosting instructions. A typical deployment separates the React frontend, Express backend and MongoDB. Record actual provider names, domains and deployment settings from the live environment; this logical diagram does not prove a specific production topology.

Keep all credentials in environment variables. Never commit real secrets.
