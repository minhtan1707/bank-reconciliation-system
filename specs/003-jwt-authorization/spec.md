# Feature Specification: JWT Authorization

**Created**: 2026-12-28
**Status**: Specified
**Input**: Assignment marks client authorization as optional. This project implements login + JWT as its own task, separate from transaction import.

## User Scenarios & Testing

### User Story 1 - Back-office user logs in (Priority: P1)

A Bank ABC back-office client sends credentials and receives a JWT access token.

**Why this priority**: Import must be callable only after authorization.

**Independent Test**: Call login with valid credentials and receive `access_token`.

**Acceptance Scenarios**:

1. **Given** valid credentials, **When** the client logs in, **Then** the API returns a JWT access token.
2. **Given** invalid credentials, **When** the client logs in, **Then** the API returns 401 and does not reveal which field was wrong.

### User Story 2 - Import requires the issued token (Priority: P1)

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

### Key Entities

- **User**: back-office account used to obtain a JWT.

## Success Criteria

- **SC-001**: A client can log in and use the token on a protected import call.
- **SC-002**: README contains full CURL commands for login and authorized import.

## Assumptions

- Frontend is out of scope. CURL is the client.
- One seeded local back-office user is enough for the assignment.
- Refresh tokens are optional for this assignment.
