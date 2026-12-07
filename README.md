# ZenScail

ZenScail is a full-stack AI productivity workspace built with React, Vite, Node.js, Express, TypeScript, and MongoDB. It combines account management, tasks, notes, goals, calendar data, and an authenticated AI assistant in a responsive dark SaaS interface.

## Features

- **Account authentication**
  - Local registration and login
  - Short-lived JWT access tokens
  - HTTP-only refresh cookie with rotating refresh sessions
  - Password changes with session revocation
  - Profile, timezone, and theme preferences
- **Tasks**
  - Create, update, complete, and delete user-owned tasks
  - Status, priority, category, due date, reminder, and tags
  - Filtering, text search, and pagination
- **Notes**
  - Create, edit, pin, archive, tag, search, and delete notes
  - Pinned and archived views
- **Goals**
  - Track target and current values, units, deadlines, and status
  - Active, paused, completed, and cancelled states
- **AI assistant**
  - Persistent conversations and message history
  - Gemini or Groq provider support
  - Productivity context from the user's tasks, goals, and notes
  - Supported task actions include create, complete, and update
- **Google integration**
  - OAuth connection for an existing authenticated account
  - AES-GCM encryption for stored access and refresh tokens
- **Calendar**
  - User calendar-event read API with `from` and `to` filtering
  - Calendar UI page

## Technology Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, TypeScript, React Router, Axios, Framer Motion, Lucide React |
| Backend | Node.js, Express 5, TypeScript, Mongoose |
| Database | MongoDB |
| Authentication | bcrypt, JWT, HTTP-only cookies |
| AI | Google Gemini SDK or Groq OpenAI-compatible API |
| Integrations | Google OAuth 2.0, Google APIs |
| Security | Helmet, CORS, cookie-parser, AES-GCM token encryption, rate limiting |
| Tests | Vitest, Supertest |

## Project Structure

```text
zenscail/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB configuration
│   │   ├── constants/
│   │   ├── controllers/     # HTTP request handlers
│   │   ├── middleware/      # Authentication middleware
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Auth, AI, calendar, email helpers
│   │   ├── tests/           # Backend smoke tests
│   │   └── server.ts        # Application entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── PremiumApp.tsx   # Routes and primary UI
│   │   ├── api.ts           # Axios client and token refresh interceptor
│   │   └── premium.css
│   └── package.json
├── run-zenscail.bat         # Windows start helper
└── PROJECT_STATUS.md
```

## Prerequisites

- Node.js and npm
- MongoDB running locally or a MongoDB Atlas connection
- A Gemini or Groq API key for live AI responses
- Google OAuth credentials only if account connection will be tested

No specific Node.js version is pinned in the package manifests.

## Quick Start on Windows

The simplest setup is to use the bundled launcher:

```powershell
.\run-zenscail.bat
```

The launcher installs missing dependencies, starts the backend and frontend in separate terminals, and opens `http://localhost:5173`.

Before starting, create the backend environment file:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend\.env` with real MongoDB and provider credentials.

## Manual Setup

### 1. Start MongoDB

For a local MongoDB instance, the example URI is:

```text
mongodb://127.0.0.1:27017/zenscail
```

For MongoDB Atlas, set `MONGODB_URI` to your Atlas connection string.

### 2. Configure the backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

The API runs at `http://localhost:5000` by default.

### 3. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` by default.

## Environment Variables

Configure these values in `backend/.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Backend port. Defaults to `5000`. |
| `NODE_ENV` | No | Use `development` locally or `production` for deployment. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign access and OAuth state tokens. |
| `JWT_REFRESH_SECRET` | Yes | Secret used to sign refresh tokens. |
| `ENCRYPTION_KEY` | Yes | 64-character hexadecimal key for AES-GCM token encryption. |
| `AI_PROVIDER` | No | `gemini` or `groq`. Defaults to `gemini`. |
| `GEMINI_API_KEY` | With Gemini | Google Gemini API key. |
| `GEMINI_MODEL` | No | Gemini model; defaults to `gemini-2.5-flash`. |
| `GROQ_API_KEY` | With Groq | Groq API key. |
| `GROQ_MODEL` | No | Groq model; defaults to `llama-3.3-70b-versatile`. |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth application client ID. |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth application client secret. |
| `GOOGLE_REDIRECT_URI` | Optional | OAuth callback URL; defaults to the local callback in the example file. |
| `FRONTEND_URL` | Yes | Exact frontend origin allowed by CORS. |

Generate a 64-character hex encryption key with PowerShell:

```powershell
-join ((1..32) | ForEach-Object { '{0:X2}' -f (Get-Random -Maximum 256) })
```

Example frontend override:

```text
VITE_API_URL=http://localhost:5000
```

`VITE_API_URL` is optional and defaults to `http://localhost:5000`.

## Authentication Flow

1. Register or log in through `/api/v1/auth/register` or `/api/v1/auth/login`.
2. The backend returns a short-lived access token and sets an HTTP-only `zenscail_refresh` cookie.
3. The frontend stores the access token in memory and sends it as a bearer token.
4. When a request receives `401`, the Axios interceptor calls `/api/v1/auth/refresh`.
5. Refresh rotates the refresh-session token and updates the cookie.
6. Logout revokes the authenticated refresh session and clears the cookie.

The refresh cookie is not accessible to JavaScript. In production it uses `secure` and `sameSite=none`; the frontend and backend origins must be configured to support that cross-site setup.

## API Endpoints

### Health

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | API welcome response |
| `GET` | `/api/health` | Service health check |

### Authentication

| Method | Endpoint | Authentication |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public |
| `POST` | `/api/v1/auth/login` | Public |
| `POST` | `/api/v1/auth/refresh` | Refresh cookie |
| `POST` | `/api/v1/auth/logout` | Bearer token |
| `GET` | `/api/v1/auth/me` | Bearer token |
| `PATCH` | `/api/v1/auth/me` | Bearer token |
| `POST` | `/api/v1/auth/change-password` | Bearer token |

Authentication, registration, login, and refresh requests are rate limited.

### Productivity

All productivity endpoints require a bearer access token.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/productivity/tasks` | List tasks |
| `POST` | `/api/v1/productivity/tasks` | Create a task |
| `PATCH` | `/api/v1/productivity/tasks/:id` | Update a task |
| `POST` | `/api/v1/productivity/tasks/:id/complete` | Mark a task complete |
| `DELETE` | `/api/v1/productivity/tasks/:id` | Delete a task |
| `GET` | `/api/v1/productivity/notes` | List notes |
| `POST` | `/api/v1/productivity/notes` | Create a note |
| `PATCH` | `/api/v1/productivity/notes/:id` | Update a note |
| `DELETE` | `/api/v1/productivity/notes/:id` | Delete a note |
| `GET` | `/api/v1/productivity/goals` | List goals |
| `POST` | `/api/v1/productivity/goals` | Create a goal |
| `PATCH` | `/api/v1/productivity/goals/:id` | Update a goal |
| `DELETE` | `/api/v1/productivity/goals/:id` | Delete a goal |
| `GET` | `/api/v1/productivity/calendar/events` | List calendar events |

Task filtering supports `status`, `priority`, `category`, `search`, `page`, and `limit`. Calendar filtering supports `from` and `to` ISO 8601 dates.

### AI

All AI endpoints require authentication and are limited to 20 requests per minute.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/ai/conversations` | List recent conversations |
| `GET` | `/api/v1/ai/conversations/:id` | Get a conversation and messages |
| `POST` | `/api/v1/ai/chat` | Send a message and optionally execute task actions |

The chat body uses:

```json
{
  "message": "Create a high-priority task to prepare the project demo",
  "conversationId": "optional-conversation-id"
}
```

### Google OAuth

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/integrations/google/connect` | Start connection for the authenticated account |
| `GET` | `/api/v1/integrations/google/callback` | Google OAuth callback |

This flow connects Google to an existing ZenScail account. It does not create a local account or provide standalone Google login.

## Development Commands

### Backend

```powershell
cd backend
npm run dev       # Watch mode
npm test          # Vitest suite
npm run build     # Compile to dist/
npm start         # Run compiled server
```

### Frontend

```powershell
cd frontend
npm run dev       # Vite development server
npm run lint      # Oxlint
npm run build     # TypeScript project build and Vite production bundle
npm run preview   # Preview the production bundle
```

## Testing

Run the backend tests from the repository root:

```powershell
cd backend
npm test
```

The current suite includes backend health and authorization smoke tests. Live database, provider, OAuth, and frontend browser flows require external credentials or services.

## Production Deployment

Before deployment:

- Set `NODE_ENV=production`.
- Use HTTPS for both frontend and backend.
- Set `FRONTEND_URL` to the exact frontend origin.
- Use a persistent MongoDB database such as MongoDB Atlas.
- Set strong, independent `JWT_SECRET` and `JWT_REFRESH_SECRET` values.
- Set `ENCRYPTION_KEY` once and keep it stable, or existing encrypted tokens cannot be decrypted.
- Configure the refresh cookie for the real frontend/backend topology.
- Keep AI and Google secrets in backend environment variables only.
- Add your production callback URL to Google OAuth and set `GOOGLE_REDIRECT_URI` accordingly.

Build and run the applications:

```powershell
cd backend
npm run build
npm start

cd ../frontend
npm run build
npm run preview
```

The frontend build output is `frontend/dist`. The backend compiled entry point is `backend/dist/server.js`.

## Current Limitations

- Google OAuth is account connection only; standalone Google login/account creation is not implemented.
- Calendar events currently have a read endpoint; create, update, and delete calendar APIs are not implemented.
- Password reset and email verification are not implemented.
- Live AI responses require a valid provider key.
- Database-backed and OAuth flows require running external services.
- Refresh-session reuse/replay behavior needs full integration testing with MongoDB.
- CSRF hardening is still recommended for cross-site production cookie deployments.

## Troubleshooting

### Backend exits because MongoDB cannot connect

- Confirm MongoDB is running.
- Confirm `MONGODB_URI` is correct.
- For Atlas, confirm network access and database credentials.

### Frontend cannot call the API

- Confirm the backend is running on port `5000`.
- Confirm `FRONTEND_URL` matches `http://localhost:5173`.
- Set `VITE_API_URL` in the frontend if the backend uses another URL.

### AI requests fail

- Set `AI_PROVIDER` to `gemini` or `groq`.
- Set the matching provider API key.
- Confirm the selected model is available to your account.

### Google connection does not complete

- Set all Google OAuth variables.
- Add the exact callback URL to the Google OAuth console.
- Connect Google only after signing in to ZenScail.

### Refresh requests return 401

- Clear browser cookies for the local origin and sign in again.
- In local development, confirm cookies remain on the same frontend/backend host setup.
- In production, confirm HTTPS and cross-origin cookie settings.
