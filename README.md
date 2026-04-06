# Finance Dashboard Backend

## Overview

A banking finance dashboard backend with double-entry ledger accounting,
role-based access control, and company-wide analytics.

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication with token blacklisting
- Nodemailer for email notifications

## Roles

- **user** — can view own accounts, balances, and personal dashboard
- **analyst** — can view all users' data and company-wide analytics (read only)
- **admin** — full control, user management, account management

## Setup

1. Clone the repo
2. Run `npm install`
3. Create `.env` file:

## 🔐 Environment Variables

Create a `.env` file in the root directory and add:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=3000
EMAIL_USER=your_gmail
CLIENT_ID=your_oauth_client_id
CLIENT_SECRET=your_oauth_client_secret
REFRESH_TOKEN=your_oauth_refresh_token
```

4. Run `node server.js`

## API Routes

### Auth (public)

| Method | Route              | Description                |
| ------ | ------------------ | -------------------------- |
| POST   | /api/auth/register | Register new user          |
| POST   | /api/auth/login    | Login and get token        |
| POST   | /api/auth/logout   | Logout and blacklist token |

### Accounts (user)

| Method | Route                            | Description         |
| ------ | -------------------------------- | ------------------- |
| POST   | /api/accounts                    | Create new account  |
| GET    | /api/accounts                    | Get own accounts    |
| GET    | /api/accounts/balance/:accountId | Get account balance |

### Transactions (user)

| Method | Route                                  | Description                     |
| ------ | -------------------------------------- | ------------------------------- |
| POST   | /api/transactions                      | Create transaction              |
| POST   | /api/transactions/system/initial-funds | Add initial funds (system only) |

### Dashboard (user)

| Method | Route                       | Description                                        |
| ------ | --------------------------- | -------------------------------------------------- |
| GET    | /api/dashboard              | All accounts + total balance + recent transactions |
| GET    | /api/dashboard/summary      | Personal credit/debit/net summary                  |
| GET    | /api/dashboard/transactions | Own transactions with filters                      |
| GET    | /api/dashboard/trends       | Monthly credit vs debit trends                     |
| GET    | /api/dashboard/categories   | Spending by category                               |

### Analytics (analyst + admin)

| Method | Route                            | Description                       |
| ------ | -------------------------------- | --------------------------------- |
| GET    | /api/analytics/revenue           | Company total credits and debits  |
| GET    | /api/analytics/trends            | Monthly company wide trends       |
| GET    | /api/analytics/categories        | Company wide category breakdown   |
| GET    | /api/analytics/top-spenders      | Top 10 spending users             |
| GET    | /api/analytics/users/:id/summary | Full summary of any specific user |

### Admin (admin only)

| Method | Route                          | Description                       |
| ------ | ------------------------------ | --------------------------------- |
| GET    | /api/admin/users               | List all users                    |
| PUT    | /api/admin/users/:id/role      | Change user role                  |
| PUT    | /api/admin/users/:id/status    | Activate or deactivate user       |
| GET    | /api/admin/accounts            | List all accounts                 |
| PUT    | /api/admin/accounts/:id/status | Freeze, unfreeze or close account |

## Design Decisions

- **Double entry ledger** — every transaction creates two immutable ledger
  entries (DEBIT + CREDIT). Balance is always derived from ledger aggregation,
  never stored directly. This ensures financial accuracy.
- **Idempotency keys** — prevents duplicate transactions if a request is
  retried. Same key always returns the same result.
- **MongoDB sessions** — debit and credit ledger entries are created inside
  an atomic session. If either fails, both are rolled back.
- **Token blacklisting** — logout invalidates the token immediately by storing
  it in a blacklist collection with a 3 day TTL index.
- **Soft approach to accounts** — accounts can be FROZEN or CLOSED but
  never deleted. Financial history is always preserved.

## Assumptions

- A newly registered user gets the role of "user" by default.
- Only an admin can promote users to analyst or admin.
- An inactive user is blocked from all API requests even with a valid token.
- Analysts have read-only access — they cannot create or modify any data.
- The system user account for initial funds must be seeded manually in the DB
  with systemUser: true.
