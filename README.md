# Carnet

A service-record manager for auto mechanics. Track the vehicles you repair, the
work performed on each, and the clients who own them. Vehicles are deduplicated
by license plate, so every repeat visit automatically builds a full service
history.

## Tech stack

- **Next.js (App Router)** + **TypeScript**
- **Tailwind CSS** + **shadcn/ui**
- **PostgreSQL** via **Prisma ORM**
- **Auth.js (NextAuth v5)** with the Credentials provider and JWT sessions
- **Zod** for shared client/server validation
- **react-hook-form** for forms

## Features

- Email/password sign up and login with hashed passwords (bcrypt)
- Session-protected dashboard (middleware-guarded)
- Create service records with make, model, year, license plate, client, work
  description, and service date (defaults to today)
- Records overview with search, make filter, date-range filter, and sorting
  (responsive cards on mobile/tablet, table on desktop)
- Per-vehicle service history with a "last serviced" badge and full timeline
- Each mechanic only sees their own data

## Prerequisites

- Node.js 20+
- A running PostgreSQL instance

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables. Copy the example and fill in your values:

   ```bash
   cp .env.example .env
   ```

   - `DATABASE_URL` - your PostgreSQL connection string, e.g.
     `postgresql://user:password@localhost:5432/carnet?schema=public`
   - `AUTH_SECRET` - a long random string (generate with `npx auth secret`)

3. Apply the database schema:

   ```bash
   npx prisma migrate dev
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

## Useful commands

| Command                  | Description                          |
| ------------------------ | ------------------------------------ |
| `npm run dev`            | Start the development server         |
| `npm run build`          | Production build                     |
| `npm run start`          | Run the production build             |
| `npm run lint`           | Lint the project                     |
| `npx prisma studio`      | Browse the database in a GUI         |
| `npx prisma migrate dev` | Create/apply a development migration |

## Project structure

```
src/
  app/
    (auth)/login, (auth)/signup   # Auth pages (centered layout)
    dashboard/                    # Protected dashboard
    api/auth/[...nextauth]/       # Auth.js route handlers
  components/
    auth/                         # Login & signup forms
    dashboard/                    # Header, tabs, records, history, etc.
    ui/                           # shadcn/ui primitives
  lib/
    actions/                      # Server Actions (auth, service records)
    queries/                      # Read queries (records, vehicles)
    validators/                   # Zod schemas
    utils/                        # Formatting & license-plate helpers
    db.ts                         # Prisma client singleton
    auth-utils.ts                 # getCurrentUser / requireUser
  auth.ts, auth.config.ts         # Auth.js configuration
  middleware.ts                   # Route protection
prisma/schema.prisma              # Data model
```
