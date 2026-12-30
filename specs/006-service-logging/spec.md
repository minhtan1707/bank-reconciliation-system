# Feature Specification: Service Logging

**Created**: 2026-12-30
**Status**: Complete
**Input**: Add logs to both services to show that they are running.
**Coverage ID**: `002-service-logging`
**Source file**: `docs/requirements/002-service-logging/request.md`
**Insert after**: `005-file-storage`

## User Scenarios & Testing

### User Story 1 - See service startup and HTTP requests (Priority: P1)

An operator watching either service terminal sees the address the service listens on and one line for each HTTP request it handles.

**Why this priority**: Without request logs, a running service looks idle while clients call it.

**Independent Test**: Start both services and call each health endpoint.

**Acceptance Scenarios**:

1. **Given** a service is starting, **When** it begins listening, **Then** it logs its name and listening address.
2. **Given** a service is running, **When** a client calls any endpoint, **Then** the service logs the method, path, status code, and duration.
3. **Given** a request is rejected, **When** the response is sent, **Then** the rejected status code is logged.

### User Story 2 - See import progress (Priority: P1)

An operator watching `import-service` sees login outcomes, accepted imports, background processing, and calls to `transaction-service`.

**Why this priority**: Import work continues after the upload response, so logs are the only live view of it.

**Independent Test**: Log in and import `samples/transactions.csv`.

**Acceptance Scenarios**:

1. **Given** a login attempt, **When** it succeeds or fails, **Then** the outcome is logged.
2. **Given** an accepted upload, **When** background processing runs, **Then** acceptance, start, each batch, and completion are logged with the import ID.
3. **Given** a batch is sent to `transaction-service`, **When** the call succeeds or is retried, **Then** that outcome is logged.

### User Story 3 - See transaction persistence (Priority: P1)

An operator watching `transaction-service` sees each batch it receives and writes.

**Why this priority**: This shows that the inter-service call reached persistence.

**Independent Test**: Send one batch to the internal batch endpoint.

**Acceptance Scenarios**:

1. **Given** a valid batch, **When** it is written, **Then** the service logs the import ID and the number of transactions.

### Edge Cases

- A file with many invalid rows logs only the first few invalid row numbers. The completion log reports the total.
- A large file logs once per batch, never once per valid row.

## Requirements

### Functional Requirements

- **FR-001**: Each service MUST log its name and listening address after startup.
- **FR-002**: Each service MUST log every HTTP request with method, path, status code, and duration.
- **FR-003**: `import-service` MUST log login outcomes, accepted imports, processing start, batch progress, and completion counts.
- **FR-004**: `import-service` MUST log calls to `transaction-service` and failed batch attempts.
- **FR-005**: `transaction-service` MUST log each received and written batch.
- **FR-006**: Logs MUST NOT contain passwords, tokens, request headers, query strings, or transaction contents.
- **FR-007**: Invalid-row warnings MUST be limited per import.
- **FR-008**: This feature needs no new SQL tables.

### Key Entities

- **Log entry**: A timestamped message describing one service event.

## Success Criteria

- **SC-001**: Every health, login, import, and batch request produces a request log line.
- **SC-002**: One import produces progress logs in both services that share the same import ID.

## Assumptions

- Logs go to the service's standard console output.
