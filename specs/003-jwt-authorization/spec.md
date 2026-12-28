# Feature Specification: JWT Authorization

**Created**: 2026-12-28
**Status**: In progress
**Input**: Assignment marks client authorization as optional. This project implements login + JWT as its own task, separate from transaction import.
**Coverage ID**: `001-assignment-be`
**Source file**: `Assignment - BE.pdf`
**Insert after**: `002-inter-service-communication`

## User Scenarios & Testing

### User Story 1 - Back-office user logs in (Priority: P1)

A Bank ABC back-office client sends credentials and receives a JWT access token.

**Why this priority**: Import must be callable only after authorization.

**Independent Test**: Call login with valid credentials and receive `access_token`.

**Acceptance Scenarios**:

1. **Given** valid credentials, **When** the client logs in, **Then** the API returns a JWT access token.
2. **Given** invalid credentials, **When** the client logs in, **Then** the API returns 401 and does not reveal which field was wrong.

### User Story 2 - Fresh start creates the users table (Priority: P1)

A clean checkout or a new Docker volume must create the back-office `users` table before login is used. The table starts without test fixtures. The local login account required to run CURL is created when the application starts, not as sample SQL data.

**Independent Test**: Start PostgreSQL from a new volume, start import-service, and confirm the `users` table exists.

**Acceptance Scenarios**:

1. **Given** a new Docker volume, **When** the project starts, **Then** the `users` table exists.
2. **Given** that fresh start, **When** schema setup finishes, **Then** no sample transaction or session rows are inserted.
3. **Given** an empty `users` table, **When** import-service starts, **Then** the local back-office login account is created so CURL login can run.

### User Story 3 - Import requires the issued token (Priority: P1)

The client sends the JWT on import requests. Import without a valid token is rejected.

**Independent Test**: Call import without a token, then with a valid token.

**Acceptance Scenarios**:

1. **Given** no token or an invalid token, **When** the client calls import, **Then** the API returns 401.
2. **Given** a valid token, **When** the client calls import, **Then** the request is accepted for processing.

### Edge Cases

- Expired token
- Missing `Authorization` header
- Token issued for a different secret

## Requirements

- **FR-001**: System MUST expose a login API that issues a JWT.
- **FR-002**: Import APIs MUST require `Authorization: Bearer <token>`.
- **FR-003**: Health endpoints MAY stay public.
- **FR-004**: Internal service-to-service calls MUST use `INTERNAL_SERVICE_TOKEN`, not the client JWT.
- **FR-005**: Passwords MUST be stored hashed. Login MUST NOT leak whether the username exists.
- **FR-006**: A fresh start, including a new Docker volume or image, MUST create the `users` table.
- **FR-007**: Schema setup MUST NOT insert test users or other sample business data.
- **FR-008**: When the application starts with an empty `users` table, it MUST create the local back-office login account used by README CURL.

### Key Entities

- **User**: back-office account used to obtain a JWT.

## Success Criteria

- **SC-001**: A client can log in and use the token on a protected import call.
- **SC-002**: README contains full CURL commands for login and authorized import.
- **SC-003**: After a fresh start, the `users` table exists and login works without SQL test fixtures.

## Assumptions

- Frontend is out of scope. CURL is the client.
- One local back-office user, created at application startup when the `users` table is empty, is enough for the assignment.
- Refresh tokens are optional for this assignment.
- Test users belong in tests, not in schema setup.
