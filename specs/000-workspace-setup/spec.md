# Feature Specification: Workspace Setup

**Created**: 2026-12-28
**Status**: Complete
**Input**: Prepare a local NestJS + PostgreSQL + Docker workspace for the Bank Reconciliation assignment.
**Coverage ID**: `001-assignment-be`
**Source file**: `Assignment - BE.pdf`
**Insert after**: start of project

## User Scenarios & Testing

### User Story 1 - Local workspace is ready (Priority: P1)

The engineer can open the repository, install dependencies, start both NestJS services, and continue the assignment in later Cursor sessions.

**Independent Test**: `npm install`, start both services, call health CURL commands.

**Acceptance Scenarios**:

1. **Given** a clean checkout, **When** dependencies are installed, **Then** both NestJS apps build.
2. **Given** both services are running, **When** `GET /api/v1/health` is called, **Then** each service returns its own `service_name`.

## Requirements

- **FR-001**: Repository MUST contain NestJS 12 services for import and transactions.
- **FR-002**: Repository MUST contain Docker Compose for PostgreSQL.
- **FR-003**: Repository MUST contain Cursor skills, rules, and spec templates.
- **FR-004**: README MUST follow the assignment README sections.
- **FR-005**: A fresh start, including a new Docker volume, MUST start PostgreSQL. Feature specs own creation of their SQL tables. Schema setup MUST NOT insert test or sample business data.

## Success Criteria

- **SC-001**: Health endpoints respond locally.
- **SC-002**: Later sessions can implement features from `specs/001-*` and `specs/002-*`.
