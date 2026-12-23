# Lab Experience

**SEN 311 Scenario 12 · Group 12** — a laboratory, equipment, booking and fault management application.

## Architecture

- Frontend: Next.js 14 App Router, React 18 and Tailwind CSS
- API: Express 4 and TypeScript
- Data: PostgreSQL through Prisma 5
- Authentication: bcrypt password hashing and signed JWT bearer tokens

This archive retains its existing web architecture. The project ZIP does not include the older Java skeleton. No payment or group membership registration feature is part of this application.

## Requirements

- Node.js 18 or newer
- PostgreSQL 14 or newer (Supabase PostgreSQL works)

## Local setup

1. Create a PostgreSQL database.
2. In `backend`, copy `.env.example` to `.env`. Set `DATABASE_URL` and a random `JWT_SECRET` of at least 32 characters. Set `FRONTEND_URL=http://localhost:3000`.
3. Install and start the API:

   ```sh
   cd backend
   npm install
   npx prisma migrate deploy
   npm run dev
   ```

4. Optional local sample data: set `SEED_DEMO_PASSWORD` to a unique password of at least 10 characters, then run `npm run prisma:seed`. The seed command refuses to run in production and does not delete existing records. Demo accounts are `student@labexperience.edu`, `lecturer@labexperience.edu`, `tech@labexperience.edu`, and `admin@labexperience.edu`; the password is the value you set for `SEED_DEMO_PASSWORD`.
5. In a second terminal, configure and start the frontend:

   ```sh
   cd frontend
   # Copy .env.example to .env.local
   npm install
   npm run dev
   ```

6. Open http://localhost:3000. The API health endpoint is http://localhost:5000/health.

Public sign-up creates student accounts. To create the initial Platform Owner account, run `npm run create-platform-owner` from `backend` with `PLATFORM_OWNER_EMAIL`, `PLATFORM_OWNER_FULL_NAME`, and a unique `PLATFORM_OWNER_INITIAL_PASSWORD` of at least 12 characters set in the environment. The account has the internal `ADMIN` role for authorization, but the user-facing title is Platform Owner. This command refuses to change an existing account. This command refuses to change an existing account. Create lecturer and technologist accounts through a trusted database provisioning process; public sign-up cannot select those roles.

## Features

- Student registration and sign-in with role-aware API authorization.
- Laboratory and equipment browsing, equipment availability, and staff equipment/laboratory management.
- Booking request, overlap checks, approval/rejection, issue/return and cancellation workflows.
- Fault records and staff status updates through the API.
- Live dashboard, booking, equipment and fault reports for laboratory staff.

## Environment variables

Backend: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` (optional), `PORT` (optional), `NODE_ENV`, `FRONTEND_URL`, and `SEED_DEMO_PASSWORD` (local seed only). Frontend: `NEXT_PUBLIC_API_URL`.

Never commit `.env` or `.env.local`. Use provider-managed secrets for deployed services.

## Deployment

### Supabase PostgreSQL

Create a database and copy its PostgreSQL connection string. Configure it as the Render `DATABASE_URL`. Use a connection string supported by Prisma; use Supabase's direct connection for migrations when available and its pooler for runtime if required by the deployment network.

### Render API

Create a Node web service with the repository root `backend` (or set the root directory to `backend`). Use:

- Build: `npm install && npx prisma generate && npm run build`
- Start: `npx prisma migrate deploy && npm start`

Set `DATABASE_URL`, `JWT_SECRET` (32+ random characters), `JWT_EXPIRES_IN=7d`, `NODE_ENV=production`, `FRONTEND_URL` to the deployed Vercel origin, and `PORT` if Render does not supply it. Do not set `SEED_DEMO_PASSWORD` in production.

### Vercel frontend

Import the project with `frontend` as the root directory and set `NEXT_PUBLIC_API_URL` to the Render API URL plus `/api`, for example `https://your-api.onrender.com/api`. Redeploy after changing this public build-time variable.

No deployment has been performed by this project preparation.

## Database migrations

`backend/prisma/schema.prisma` defines the PostgreSQL data model. The initial migration is in `backend/prisma/migrations`. For future schema changes, create a migration in development with `npx prisma migrate dev --name descriptive_change`, then deploy it with `npx prisma migrate deploy`.

## Security notes and limitations

The API checks roles server-side and returns generic messages for unexpected server errors. JWTs are currently held by the frontend in browser local storage and sent as bearer tokens; a future security improvement is an HttpOnly cookie session. Admin role assignment is not exposed as a public registration option. Use a trusted process to create the first admin account. The application includes profile name editing, administrator account status management, and a fault reporting page. Lecturer and technologist account provisioning still requires a trusted database operation. The Platform Owner is the only account intended to control privileged account setup; do not expose its setup secrets in frontend variables or public documentation.

## Checks

Run `npm run build` in both `backend` and `frontend`. Run `npx prisma validate` and `npx prisma migrate deploy` in `backend` after configuring a reachable PostgreSQL database. Booking concurrency and full workflow checks require a running database and test accounts.


