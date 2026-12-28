# Feature Specification: Inter-Service Communication

**Created**: 2026-12-28
**Status**: Partially scaffolded
**Input**: Assignment requires at least two backend web services and demonstrated inter-service communication.
**Coverage ID**: `001-assignment-be`
**Source file**: `Assignment - BE.pdf`
**Insert after**: `001-transaction-import`

## User Scenarios & Testing

### User Story 1 - Import service calls transaction service (Priority: P1)

`import-service` calls `transaction-service` over HTTP. The current scaffold exposes `GET /api/v1/health/downstream` as the first communication path. Later import batches will use the same boundary.

**Independent Test**: Start both services and call the downstream health CURL.

**Acceptance Scenarios**:

1. **Given** both services are running, **When** import-service requests downstream health, **Then** it returns transaction-service health.
2. **Given** transaction-service is down, **When** downstream health is requested, **Then** import-service returns 503.

## Requirements

- **FR-001**: The solution MUST include at least two backend HTTP services.
- **FR-002**: The services MUST communicate with each other.
- **FR-003**: Import persistence MUST go through transaction-service, not a shared in-process repository.
- **FR-004**: A fresh start MUST leave transaction-service able to persist batches because the `transactions` table from `specs/001-transaction-import` already exists.
- **FR-005**: Inter-service setup MUST NOT insert sample or test transaction rows.

## Success Criteria

- **SC-001**: Downstream health CURL succeeds when both services run.
- **SC-002**: Diagrams show the HTTP call between services.
- **SC-003**: After a fresh start, batch persistence can write to an existing empty `transactions` table.
