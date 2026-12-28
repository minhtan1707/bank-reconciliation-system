# Feature Specification: Import Session Management

**Created**: 2026-12-28
**Status**: Specified
**Priority**: Bonus, for later scaling
**Input**: Client should receive an import session id immediately. Background work inserts rows. Later a message broker or cron job can replace the worker without changing the public API.
**Coverage ID**: `001-assignment-be`
**Source file**: `Assignment - BE.pdf`
**Insert after**: `003-jwt-authorization`

## User Scenarios & Testing

### User Story 1 - Accept import and return session id immediately (Priority: P1)

The back-office client uploads a file and receives an `import_id` without waiting for all rows to be inserted.

**Why this priority**: A 1 million+ row file cannot keep the HTTP request open until insert finishes.

**Independent Test**: Upload `samples/transactions.csv` and confirm the response returns `import_id` with status `accepted` before processing completes.

**Acceptance Scenarios**:

1. **Given** a valid JWT and file, **When** the client calls import, **Then** the API returns `import_id` immediately.
2. **Given** that `import_id`, **When** the client later calls the status API, **Then** the API returns the current session status and counts.

### User Story 2 - Background insert does not change the public API (Priority: P1)

Inserting, retries, and later reconciliation run behind the session. The client still uses the same import and status endpoints.

**Acceptance Scenarios**:

1. **Given** an accepted import, **When** background processing runs, **Then** each valid row becomes one transaction record.
2. **Given** a later worker change such as Kafka, pub/sub, or cron, **When** the client uses the same APIs, **Then** request and response contracts stay the same.

### User Story 3 - Fresh start creates the import_sessions table (Priority: P1)

A clean checkout or a new Docker volume must create the `import_sessions` table before import is used. The table starts empty. Session rows appear only when a client uploads a file or a test creates a session.

**Independent Test**: Start PostgreSQL from a new volume, start the services, and confirm the `import_sessions` table exists with zero rows.

**Acceptance Scenarios**:

1. **Given** a new Docker volume, **When** the project starts, **Then** the `import_sessions` table exists.
2. **Given** that fresh start, **When** no import has run, **Then** the `import_sessions` table contains no sample or test rows.

### User Story 4 - Retry and recover after errors or restart (Priority: P1)

If a batch fails or a service stops, the session remains queryable. Background work can retry without changing the public APIs.

**Acceptance Scenarios**:

1. **Given** a session in `processing`, **When** `transaction-service` is temporarily unavailable, **Then** the worker retries the batch and the client can still poll the same `import_id`.
2. **Given** `import-service` stops while a session is `processing`, **When** the service starts again, **Then** the session is recovered from the database and saved file.
3. **Given** processing cannot continue, **When** the client polls status, **Then** the API returns `failed` with the recorded counts.

### Edge Cases

- Upload accepted, then background worker fails
- Client polls before processing starts
- Duplicate status checks for the same `import_id`
- Service restart while a session is `processing`
- Retry of a batch that was already inserted

## Requirements

- **FR-001**: `POST /api/v1/imports` MUST create an import session and return `import_id` immediately.
- **FR-002**: System MUST persist session state in a session-management table.
- **FR-003**: `GET /api/v1/imports/{import_id}` MUST return status, processed count, and failed count.
- **FR-004**: Row streaming, validation, and inserts MUST run in background work after the accept response.
- **FR-005**: Public import and status contracts MUST stay stable if background execution later moves to a broker or cron job.
- **FR-006**: Session APIs MUST require the JWT from `specs/003-jwt-authorization`.
- **FR-007**: Session status MUST survive process restart because it is stored in PostgreSQL.
- **FR-008**: Failed batch inserts MUST be retryable without creating duplicate transaction rows.
- **FR-009**: Unrecoverable processing errors MUST mark the session `failed` so the client can read that state.
- **FR-010**: A fresh start, including a new Docker volume or image, MUST create the `import_sessions` table.
- **FR-011**: Schema setup MUST NOT insert sample or test session rows. Session data MUST be created by import or by tests.

### Key Entities

- **ImportSession**: `import_id`, file name, status, processed count, failed count, timestamps.
- **Transaction**: final imported row, linked to `import_id`.

## Success Criteria

- **SC-001**: Import HTTP response returns before all rows are inserted.
- **SC-002**: Client can poll one `import_id` until `completed` or `failed`.
- **SC-003**: README documents both the accept CURL and the status CURL.
- **SC-004**: After a fresh start, the `import_sessions` table exists and is empty until import or tests write rows.

## Assumptions

- `import_id` is the public session id. It is the same identifier the client may call a txn/session id.
- First implementation may use an in-process background worker.
- Kafka, pub/sub, and cron are later replacements for that worker, not part of this bonus task.
- The uploaded file must be stored before the accept response, because the request stream ends when the response is sent.
- File bytes are saved through `specs/005-file-storage`. The session table stores the storage key, not the file contents.
