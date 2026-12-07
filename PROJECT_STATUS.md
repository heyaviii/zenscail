# ZenScail Project Status

Last updated: 2026-11-29

## Completed
- Express 5 + TypeScript backend scaffold and health endpoint
- MongoDB/Mongoose integration
- Local registration and login
- JWT access tokens and hashed refresh-token sessions
- Refresh-token rotation with HTTP-only cookies
- Per-session logout and password-change session revocation
- Protected routes and account status validation
- Authentication, refresh, and AI rate limiting
- Profile read/update and timezone/theme preferences
- Password change for local accounts
- User-owned Task, Note, Goal, and calendar event models/APIs
- Task completion, filtering, search, and pagination
- Note search, pinning, tags, and archive fields
- Goal progress/status/deadline tracking
- Provider-based Gemini and Groq AI integration
- Context-aware persisted conversations and messages
- React/Vite/TypeScript frontend with landing, auth, dashboard, tasks, notes, goals, assistant, calendar, and settings
- Axios API client with credential cookies and access-token refresh retry
- Responsive dark SaaS UI
- Google OAuth account-connect flow and AES-GCM encrypted integration tokens
- Backend smoke tests for health and route authorization
- Backend and frontend production builds
- README and environment variable documentation

## Requires external credentials or accounts
- A real MongoDB connection for database-backed API testing
- Gemini or Groq API credentials for live AI responses
- Google OAuth client credentials for login/connection testing
- Email provider credentials for password reset/email verification
- Production hosting and database configuration

## Remaining work
- Google OAuth login/account creation (current route connects Google to an authenticated account)
- Calendar event create/update/delete API (read API and Google connection model exist)
- Password reset and email verification
- Full refresh reuse-rejection tests against MongoDB
- Registration/login/productivity/AI integration tests with a test database
- Frontend automated tests
- CSRF hardening for cross-site production cookie deployments
- Stronger Zod request validation across productivity and AI endpoints
- Commit/CI/CD and deployment manifests

## Known limitations
- Live AI calls are not claimed as tested without a configured provider key.
- Live MongoDB operations are not claimed as tested without a running database.
- The Google flow is account connection, not standalone Google login/account creation.
- Refresh session support is implemented, but replay/reuse behavior still needs a real MongoDB test run.
- The frontend is connected to backend endpoints but requires both servers running.

## Verification
- Backend TypeScript build passes.
- Backend Vitest suite passes: 3 smoke tests.
- Frontend TypeScript and Vite production build passes.
