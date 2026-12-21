# Leave Management Frontend

Next.js App Router frontend for the Laravel leave-management API.

## Setup

```powershell
pnpm install
Copy-Item .env.example .env.local -Force
pnpm dev
```

Required environment variable:

```dotenv
LARAVEL_API_URL=http://127.0.0.1:8000/api
```

This value is server-only. Next.js route handlers keep the Sanctum token in an HttpOnly cookie and proxy API calls to Laravel.

## Commands

```powershell
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
pnpm start
```

The production runtime must be able to reach the configured Laravel API URL.
