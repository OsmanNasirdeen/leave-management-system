# Employee Leave Management API

A beginner-friendly Laravel 12 REST API for employee leave requests, balances, and administrator approvals. It uses MySQL, Eloquent, Laravel Sanctum personal access tokens, Form Requests, policies, API resources, transactions, factories, seeders, filtering, pagination, and feature tests.

## Requirements

- PHP 8.2 or newer (developed with PHP 8.3)
- Composer 2
- MySQL 8+

## Installation

```bash
composer install
Copy-Item .env.example .env -Force
php artisan key:generate
```

On macOS/Linux, use `cp .env.example .env` instead of `Copy-Item`.

Edit `.env` with your MySQL credentials:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=leave_management
DB_USERNAME=leave_app
DB_PASSWORD=change-me
```

Use a dedicated MySQL user with privileges limited to the `leave_management` database, and replace `change-me` locally.

Create the named database yourself, then run:

```bash
php artisan migrate
php artisan db:seed
php artisan serve
```

The API is available at `http://127.0.0.1:8000/api`. Composer installation does not run migrations automatically.

## Demo accounts

After seeding, all demo accounts use password `password`.

| Role | Email |
| --- | --- |
| Administrator | `admin@example.com` |
| Employee | `employee1@example.com` |
| Employee | `employee2@example.com` through `employee5@example.com` |

## Authentication

Call `POST /api/login`, copy the returned `token`, and send it on protected requests:

```http
Authorization: Bearer 1|example-token
Accept: application/json
```

Registration creates an employee, initializes current-year balances for every existing leave type, and returns a token. Tokens expire after seven days. Logout revokes only the token used for that request. Login and registration endpoints are rate-limited.

## Endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/register` | Public | Register an employee |
| POST | `/api/login` | Public | Create a Sanctum token |
| POST | `/api/logout` | Authenticated | Revoke current token |
| GET | `/api/me` | Authenticated | Current user details |
| GET | `/api/leave-types` | Authenticated | List leave types |
| GET | `/api/leave-types/{id}` | Authenticated | View leave type |
| POST | `/api/leave-types` | Admin | Create leave type and balances |
| PUT | `/api/leave-types/{id}` | Admin | Update leave type |
| DELETE | `/api/leave-types/{id}` | Admin | Delete an unreferenced leave type |
| GET | `/api/leave-balances` | Authenticated | Current user's balances |
| GET | `/api/leave-requests` | Authenticated | Own requests, or all for admin |
| POST | `/api/leave-requests` | Employee | Submit request |
| GET | `/api/leave-requests/{id}` | Owner or admin | View request |
| PUT | `/api/leave-requests/{id}` | Employee owner | Update pending request |
| PATCH | `/api/leave-requests/{id}/cancel` | Employee owner | Cancel pending request |
| PATCH | `/api/leave-requests/{id}/approve` | Admin | Approve and deduct balance |
| PATCH | `/api/leave-requests/{id}/reject` | Admin | Reject pending request |
| GET | `/api/employees` | Admin | Paginated employee list |

`GET /api/leave-requests` accepts `employee_id` (admin only in effect), `leave_type_id`, `status`, `page`, and `per_page` (maximum 100). `GET /api/employees` accepts `page` and `per_page`.

## Example payloads

Register:

```json
{
  "name": "Jane Employee",
  "email": "jane@example.com",
  "password": "password",
  "password_confirmation": "password"
}
```

Submit or update a leave request:

```json
{
  "leave_type_id": 1,
  "start_date": "2026-07-10",
  "end_date": "2026-07-12",
  "reason": "Family event"
}
```

Successful resource responses use a `data` property. Validation failures return HTTP 422 with an `errors` object. Other important statuses are 201 (created), 401 (unauthenticated), 403 (forbidden), 404 (not found), and 409 (leave type is referenced).

```json
{
  "data": {
    "id": 12,
    "start_date": "2026-07-10",
    "end_date": "2026-07-12",
    "duration_days": 3,
    "reason": "Family event",
    "status": "pending"
  },
  "message": "Leave request submitted."
}
```

## Postman

Import `postman/Leave-Management-System.postman_collection.json`. The collection has `base_url`, `employee_token`, `admin_token`, `leave_type_id`, and `leave_request_id` variables. Run Employee Login and Admin Login first; their scripts save the returned tokens automatically. Adjust resource IDs after creating or listing records.

## Tests

Tests intentionally use a separate MySQL database named `leave_management_testing`. Create it manually and, if required, change the test credentials in `phpunit.xml` or create `.env.testing` from `.env.testing.example`.

```bash
Copy-Item .env.testing.example .env.testing -Force
php artisan key:generate --env=testing
php artisan test
```

`RefreshDatabase` migrates and clears only the configured testing database. Double-check the database name before running tests. The supplied suite covers authentication, submission, invalid dates, insufficient balance, overlaps, ownership, employee approval denial, successful approval, deduction, and duplicate-approval prevention.

## Business rules and limitations

- Duration is calendar days inclusive; weekends and holidays are included.
- A request must remain within one calendar year.
- Pending and approved requests cannot overlap for the same employee.
- Only pending requests may be changed, cancelled, approved, or rejected.
- Approval rechecks and row-locks the current-year balance in a transaction before deducting it.
- Updating `annual_days` does not retroactively rewrite existing balances.
- No carryover, annual reset command, notifications, multi-level approval, or reporting is included.
- This project focuses on leave management and is not a complete HR/payroll system.
