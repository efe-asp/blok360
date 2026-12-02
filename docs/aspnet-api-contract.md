# Blok360 — ASP.NET Core / SQL Server integration contract

The application is a TanStack Start frontend. This delivery does not contain a running ASP.NET API or SQL Server database. Offline demo data is held in browser memory only and resets on reload. No account, password, JWT or personal data is written to browser storage.

## Configuration

Set `VITE_API_URL` to the reachable HTTPS API origin, e.g. `https://api.example.com/api`. The requested default is `https://localhost:7145/api`; on a deployed website localhost refers to the visitor's computer. Configure CORS on ASP.NET to allow the deployed frontend origin and Authorization header. Use camelCase JSON properties, string enums and ISO-8601 dates; entity IDs are strings (GUIDs in production). DTOs are in `src/types/apartment.ts`.

## Authentication and profiles

- `POST /auth/login { email, password }` -> `AuthResponseDto { accessToken, user }`.
- `GET /auth/me` -> `AuthUserDto`. This endpoint validates the JWT and resolves roles server-side; the frontend never trusts a decoded role from an unverified token.
- `POST /auth/logout` -> 204; revoke the session/refresh credential on the API.
- `PUT /profiles/me { displayName, username, reducedMotion }` -> `UserProfileDto`. Resolve userId from the validated principal, never from client input.
- Tokens are attached by the central Axios interceptor and held only in memory. Refresh requires a new login. Signup and password recovery are not implemented in this delivery.
- API provisioning must create `Profiles` linked to the identity user's ID with `ON DELETE CASCADE`, unique normalized username, and automatic profile creation in the same transaction as signup (or an insert trigger). A user can read and update only their own profile; the API must enforce this.
- Store authorization roles in separate identity role/membership tables, never in Profiles. Profile requests cannot modify roles or apartment assignment. Account-to-apartment assignment is a separately authorized management operation.
- Admin navigation and demo view switching are not security controls. Apply `[Authorize]` and role policies to **every** privileged API endpoint; resident access must be owner-scoped server-side. The demo role toggle is disabled for real API-issued sessions.

## Workspace reads

Management role:
- `GET /dashboard/summary` -> DashboardSummaryDto.
- `GET /apartments`, `/residents`, `/dues`, `/transactions`, `/tickets`, `/announcements`, `/tasks`, `/events` -> arrays of the corresponding DTOs.

Resident role:
- `GET /resident/workspace` -> WorkspaceDto, with arrays containing only the authenticated resident's own apartment, profile/contact, dues, transactions and tickets; public building announcements and events may be included. Return no management cash balance or other residents' personal data. The resident frontend does not call the management reads.

## Mutations

- `POST /{resource}` with a DTO minus `id` -> created DTO. Admin create endpoints include apartments, residents, transactions, tickets, announcements, tasks and events.
- `PUT /{resource}/{id}` -> updated DTO or 204. Accept partial editable fields; resolve protected fields from the principal.
- `DELETE /{resource}/{id}` -> 204. UI currently uses deletion for announcements with confirmation.
- `POST /transactions/{id}/approve` -> 204. Approval is admin-only, atomic and idempotent. Validate pending status, positive amount, apartment debt, and prevent duplicate cash entries. Apply the approved collection to dues and update cash balance in one SQL transaction.
- Residents may POST tickets and payment notices only for their assigned apartment; server ignores/rejects client apartmentId substitution. Never let residents create approved collections or expenses by changing DTO type/status.
- Re-read the workspace after each successful online write. Once authenticated, errors never silently create demo records; show the failure instead.

The API must independently validate amounts, dates, enum values, uniqueness and permissions. Demo validation is for usability only, not authorization.

## Demo behavior

Without a real API token, use session-only demo data. Demo login never sends passwords or fabricates tokens. The real login form calls the API and reports connection/auth errors, offering separate demo entry. POST/PUT/DELETE in demo mode update the shared in-memory workspace immediately. Payment notices remain pending and do not change cash until management approval. Demo reset cannot reset online data.

## Not yet verifiable

Actual ASP.NET login, profile persistence, role enforcement and SQL transactions need the user's running backend and CORS configuration. They are not verified against a live API in this frontend-only delivery.
