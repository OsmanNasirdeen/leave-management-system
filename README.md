# Employee Leave Management System

A small full-stack leave management system built as a Laravel assessment project. The repository is a simple monorepo with independently runnable applications:

```text
leave-management-system/
├── backend/   Laravel 12 REST API and Sanctum authentication
└── frontend/  Next.js 16 App Router interface
```

The backend remains the source of truth for authentication, authorization, validation, balances, and approval transactions. The frontend provides employee and administrator workflows without introducing mock data.

## Technology

- Backend: PHP 8.2+, Laravel 12, MySQL, Laravel Sanctum
- Frontend: Next.js, TypeScript, Tailwind CSS v4, shadcn-style UI components, React Hook Form, Zod, SWR, Lucide React
- Package managers: Composer for `backend`, pnpm for `frontend`

## Backend setup

```powershell
cd backend
composer install
Copy-Item .env.example .env -Force
php artisan key:generate
```

Create a MySQL database and configure `backend/.env`:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=leave_management
DB_USERNAME=leave_app
DB_PASSWORD=change-me
```

Use a dedicated MySQL user with privileges limited to the `leave_management` database, and replace `change-me` locally.

Run the database setup when ready:

```powershell
php artisan migrate
php artisan db:seed
php artisan serve
```

Laravel runs at `http://127.0.0.1:8000` by default. Installation scripts do not run migrations automatically. See [backend/README.md](backend/README.md) for API endpoints, examples, testing, business rules, and the Postman workflow.

## Frontend setup

In a second terminal:

```powershell
cd frontend
pnpm install
Copy-Item .env.example .env.local -Force
pnpm dev
```

Configure the server-side backend URL in `frontend/.env.local`:

```dotenv
LARAVEL_API_URL=http://127.0.0.1:8000/api
```

The interface runs at `http://localhost:3000` by default. `LARAVEL_API_URL` is read only by Next.js route handlers and is not exposed to the browser.

## Authentication design

Laravel issues Sanctum personal access tokens. Next.js stores the token in an HttpOnly, same-site cookie and forwards authenticated requests from same-origin route handlers to Laravel. Tokens are never written to localStorage. Because the browser communicates with Next.js rather than Laravel directly, no Laravel CORS change is required for this deployment model.

For production, configure `LARAVEL_API_URL` with the deployed API URL, deploy the frontend and backend separately, and use HTTPS. The authentication cookie automatically uses the `Secure` flag in production.

Set `APP_ENV=production`, `APP_DEBUG=false`, and an application-generated `APP_KEY` in the production backend environment. Sanctum access tokens expire after seven days and logout revokes the current token.

## Demo accounts

After backend seeding, all demo accounts use password `password`:

- Administrator: `admin@example.com`
- Employees: `employee1@example.com` through `employee5@example.com`

## Frontend checks

```powershell
cd frontend
pnpm lint
pnpm typecheck
pnpm build
```

## Backend checks

Feature tests use the separate database configured in `backend/phpunit.xml`. Review that configuration before running:

```powershell
cd backend
php artisan test
```

## Independent deployment

- The backend deploys as a standard Laravel application with its own `.env`, Composer install, migration, and web-server process.
- The frontend deploys as a standard Next.js application with its own environment and pnpm build.
- Neither application invokes the other application's build process.
- The frontend requires network access from its server runtime to `LARAVEL_API_URL`.
- Multiple frontend instances work without shared session storage because authentication state is carried in the client's HttpOnly cookie; production requires HTTPS.

## Known limitations

- Leave duration uses inclusive calendar days; weekends and holidays are not excluded.
- Balances have no carryover or automatic yearly reset.
- Updating a leave type allocation does not rewrite existing balances.
- The frontend intentionally has no email, reporting, multi-level approvals, or password-reset workflow.
- Dashboard counts use the backend's existing filtered pagination metadata; no reporting endpoints were added.
