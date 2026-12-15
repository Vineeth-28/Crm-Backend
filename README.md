# CRM Backend API

A TypeScript/Express CRM backend using Prisma with MongoDB. It supports user
authentication, role-protected endpoints, ticket creation and assignment, ticket
updates, and optional SendGrid email notifications.

## Requirements

- Node.js and npm
- MongoDB (local or hosted)

## Setup

Install dependencies:

```bash
npm install
```

Create a root-level `.env` file:

```dotenv
PORT=3005
DATABASE_URL="mongodb://localhost:27017/CrmBackend"
JWT_SECRETS="replace-with-a-long-random-secret"
SALT_ROUNDS=10

# Optional: enable ticket-created email notifications
SENDGRID_API_KEY=""
MAIL_FROM=""
```

Set `DATABASE_URL` to your MongoDB connection string. Keep `JWT_SECRETS` private;
changing it invalidates existing tokens. SendGrid settings are optional: without
them, ticket creation still works and reports `notificationStatus` as
`not_configured`.

Apply the Prisma schema and generate the client:

```bash
npx prisma db push
npx prisma generate
```

Run the development server:

```bash
npm run dev
```

The API listens on port `3005` by default. Override it with `PORT`.

## Authentication

Signup creates a user with the `USER` role. Sign-in returns a JWT that expires
after one hour. In Postman, choose **Authorization → Bearer Token** and paste
the JWT from the sign-in response's `data` field.

Privileged roles are `ADMIN` and `ENGINEER`. There is no role-management API;
provision these roles in MongoDB (the `roles` field is an array). For example,
an engineer account must include `"ENGINEER"` in that array.

## API v1

### Users

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/users/signup` | Public | Create a user |
| `POST` | `/api/v1/users/signin` | Public | Sign in and receive a JWT |
| `GET` | `/api/v1/users/:id` | Public | Fetch a user's public profile |
| `GET` | `/api/v1/users` | Admin | Fetch all users' public profiles |

Example signup body:

```json
{
  "name": "Alex Customer",
  "email": "alex@example.com",
  "password": "change-this-password"
}
```

Sign in with the same `email` and `password`. User responses omit password
hashes.

### Tickets

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/tickets` | Signed in | Create and auto-assign a ticket |
| `PATCH` | `/api/v1/tickets/:id` | Admin or engineer | Update ticket details |

Ticket creation assigns the ticket to the engineer with the fewest assigned
tickets. If no engineer is available, the API returns `409 Conflict`.

Example create body:

```json
{
  "title": "Unable to sign in",
  "description": "Customer cannot access the portal",
  "clientName": "Example Corp"
}
```

Creation returns the ticket and a `notificationStatus` of `sent`,
`not_configured`, or `failed`.

Updates may include any of the following fields:

```json
{
  "status": "IN_PROGRESS",
  "ticketPriority": 2,
  "assignedTo": "engineer@example.com"
}
```

Valid statuses are `OPEN`, `IN_PROGRESS`, `RESOLVED`, `ON_HOLD`, and
`CANCELLED`. Priority must be an integer from `1` to `5`; new tickets default
to `4`. An `assignedTo` email must belong to an admin or engineer.

The current API does not expose ticket list, read, or delete endpoints.

## Testing

```bash
npm test
npm run build
```
