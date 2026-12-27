# PenCraft

PenCraft is a full-stack community journal where writers publish essays and
stories and readers browse by story or author. It is built with React, Redux
Toolkit / RTK Query, Tailwind CSS, Express, MongoDB, and Mongoose.

## What is included

- Public journal with a featured story, pagination, and server-side search
- Author directory and public author profiles
- Account registration, login, logout, and profile settings
- Authenticated story editor with cover image upload, editing, and deletion
- Owner-only write access to stories; authenticated-only image uploads
- Dashboard with real journal totals and recent stories
- Contact form that validates, rate-limits, and stores messages in MongoDB
- Responsive editorial interface with keyboard-accessible menus and dialogs
- Security headers, CSRF-resistant cookies, input validation, and safe uploads
- Unit tests, a self-contained API integration workflow, and production build

## Architecture

```text
backend/
  app.js                 Express app, security middleware, API and SPA serving
  server.js              Validates environment, connects MongoDB, starts HTTP
  config/                Environment paths and database connection
  controllers/           User, article, and contact request handlers
  middleware/            Authentication, rate limits, error handling
  models/                Mongoose schemas (User, Article, ContactMessage)
  routes/                REST routes
  tests/                 Node test runner unit and integration tests
  utils/                 Validation, HTTP errors, image signature checks, JWT
  seeder.js              Idempotent demo data import / explicit destroy
frontend/
  src/components/        Shared editorial UI, forms, dialogs, and navigation
  src/screens/           Lazy-loaded route screens
  src/slices/            RTK Query APIs and auth state
  src/utils/             Formatting, validation, safe auth storage
  src/hooks/             Debouncing and document title hooks
scripts/
  local-db.mjs           Optional in-memory MongoDB for local evaluation
  optimize-images.mjs    Re-encodes public PNGs and builds the About WebP
```

## Requirements

- Node.js 20 or newer (verified on Node 22)
- A MongoDB 6+ database (local MongoDB or MongoDB Atlas)

## Setup

```bash
npm install
npm install --prefix frontend
cp .env.example .env
```

Edit `.env` with a working `MONGO_URI` and a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`JWT_SECRET` must be at least 32 characters. In production, set
`NODE_ENV=production` and serve the app over HTTPS so the `Secure` session
cookie is sent. If a reverse proxy terminates TLS, it must forward
`X-Forwarded-Proto`.

### Optional demo data

Demo accounts no longer contain committed passwords. Supply a strong shared
demo password at import time:

```powershell
$env:SEED_PASSWORD='a-long-demo-password-123'
npm run data:import
```

The importer updates the four demo profiles to that password and creates any
missing demo stories with real author references. Other accounts are untouched.
`npm run data:destroy` removes articles, users, and contact messages and refuses
to run when `NODE_ENV=production`.

### No local MongoDB installed?

For evaluation only, start the disposable in-memory database in one terminal:

```bash
npm run db:memory
```

Then point the backend at `mongodb://127.0.0.1:27017/pencraft` for that terminal
session. Data disappears when the memory database stops.

## Run

Development (API on port 5000, Vite on port 3000 with `/api` proxy):

```bash
npm run dev
```

Production-style single server:

```bash
npm run build
# Set NODE_ENV=production, MONGO_URI, and JWT_SECRET in the environment.
npm start
```

When `frontend/dist/index.html` exists and `NODE_ENV=production`, Express serves
the built SPA and returns `index.html` for client-side routes. Hashed assets are
cached for one year; `index.html` is never cached.

## Verification

```bash
npm run lint          # ESLint, zero warnings allowed
npm test              # Backend unit tests + frontend Vitest tests
npm run build         # Production frontend bundle
npm run check         # All three
```

The integration workflow is skipped during ordinary `npm test` so it never
touches a real database. It uses an ephemeral MongoDB binary by default:

```powershell
$env:RUN_DB_TESTS='1'
npm run test:integration
```

To target a dedicated test database instead, set `TEST_MONGO_URI` as well. The
workflow creates uniquely named users, stories, messages, and one uploaded test
image, then removes them. It covers registration, login, profile password
integrity, public data exposure, article ownership, stats, image validation,
contact persistence, deletion, and logout.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | Yes | `development`, `test`, or `production` |
| `PORT` | No | API port, default `5000` |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Signing key, minimum 32 characters |
| `COOKIE_SECURE` | No | Override Secure cookies (`true`/`false`) for local production previews |
| `SEED_PASSWORD` | Import only | Strong password assigned to demo accounts by the seeder |
| `TEST_MONGO_URI` | Integration only | Dedicated test database; otherwise ephemeral memory MongoDB |

Never commit `.env`. The repository ignores `.env`, `.env.*`, and uploaded
media. If a secret has ever been committed, rotate it at the provider and purge
it from Git history as well as removing it from the current tree.

## API overview

| Method | Route | Access | Notes |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Liveness check |
| `POST` | `/api/users` | Public, rate-limited | Register; validates name, email, password |
| `POST` | `/api/users/auth` | Public, rate-limited | Login; sets HTTP-only session cookie |
| `POST` | `/api/users/logout` | Public | Clears session cookie |
| `GET` | `/api/users` | Public | Safe author list (`name`, `bio`, `avatar`) |
| `GET` | `/api/users/:id` | Public | Safe author profile |
| `GET` / `PUT` | `/api/users/profile` | Private | Read/update own profile |
| `GET` | `/api/articles` | Public | `page`, `limit`, `search`; list omits full content |
| `GET` | `/api/articles/author/:id` | Public | Paginated stories for one author |
| `GET` | `/api/articles/stats/overview` | Private | Real totals and five recent stories |
| `GET` | `/api/articles/:id` | Public | Full story plus author name/avatar |
| `POST` | `/api/articles` | Private | Author is always taken from session |
| `PUT` / `DELETE` | `/api/articles/:id` | Private owner | Updates/deletes only own stories |
| `POST` | `/api/upload` | Private | JPG/PNG/WebP, 5 MB max, byte-signature checked |
| `POST` | `/api/contact` | Public, rate-limited | Stores validated contact message |

## Security notes

- Passwords are bcrypt-hashed with cost 12 and excluded from queries by default.
- The user model only hashes when `password` is modified; saving a bio or name
  cannot corrupt the stored password.
- Sessions use a signed JWT in a `HttpOnly`, `SameSite=Strict` cookie, with
  `Secure` enabled in production. Tokens expire after seven days.
- State-changing requests are same-origin and protected by the strict cookie.
  Helmet adds CSP, frame, referrer, and MIME-sniffing protections.
- Request bodies are capped at 256 KB. All write inputs are type-checked,
  trimmed, length-bounded, and whitelisted; ownership fields are never accepted
  from clients.
- Uploads are authenticated before Multer writes to disk, use random UUID names,
  cap size, and verify file signatures rather than trusting browser MIME types.
- Public author responses omit emails and password hashes. Search input is
  escaped before use in a regular expression.
- Auth and contact routes are rate-limited. Contact submissions include a
  hidden honeypot field.

## Design notes

The interface uses a warm paper / deep ink palette, serif display typography,
thin editorial rules, and generous reading widths rather than a generic
dashboard template. Route screens are code-split with `React.lazy`; images use
lazy loading, async decoding, explicit aspect ratios, and safe fallbacks.
Public PNG assets were recompressed from about 2.4 MB to about 0.7 MB and the
About illustration was converted to a 14 KB WebP.
