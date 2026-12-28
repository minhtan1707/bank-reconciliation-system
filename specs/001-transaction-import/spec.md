# Feature Specification: Transaction Import

**Created**: 2026-12-28
**Status**: Specified
**Input**: Assignment - BE.pdf
**Coverage ID**: `001-assignment-be`
**Source file**: `Assignment - BE.pdf`
**Insert after**: `000-workspace-setup`

## User Scenarios & Testing

### User Story 1 - Import Excel or CSV transactions (Priority: P1)

Bank ABC back office uploads an Excel or CSV file of transactions. The system stores each row as one database record.

**Why this priority**: This is the core assignment requirement.

**Independent Test**: Upload `samples/transactions.csv` and confirm two persisted records.

**Acceptance Scenarios**:

1. **Given** a valid CSV with the sample columns, **When** the client imports the file, **Then** each row becomes one transaction record.
2. **Given** a valid Excel file with the same columns, **When** the client imports the file, **Then** each row becomes one transaction record.
3. **Given** a file with more than 1 million records, **When** import runs, **Then** the service streams the file and does not load all rows into memory.

### User Story 2 - Fresh start creates the transactions table (Priority: P1)

A clean checkout or a new Docker volume must create the `transactions` table before import is used. The table starts empty. Rows appear only when an import runs or a test inserts them.

**Independent Test**: Start PostgreSQL from a new volume, start the services, and confirm the `transactions` table exists with zero rows.

**Acceptance Scenarios**:

1. **Given** a new Docker volume, **When** the project starts, **Then** the `transactions` table exists.
2. **Given** that fresh start, **When** no import has run, **Then** the `transactions` table contains no sample or test rows.

### User Story 3 - Import stays behind authorization (Priority: P2)

Authorization is specified separately in `specs/003-jwt-authorization`. Import assumes the client already logged in and sends a JWT.

**Acceptance Scenarios**:

1. **Given** a valid JWT from login, **When** the client imports a valid file, **Then** the import API accepts the file.
2. **Given** no JWT, **When** the client calls import, **Then** the API returns 401.

### Edge Cases

- Missing required columns
- Invalid date, amount, or type
- Empty file
- Duplicate import retries
- Partial batch failure

## Requirements

- **FR-001**: System MUST expose an HTTP API to import transactions.
- **FR-002**: System MUST accept Excel and CSV files.
- **FR-003**: Each transaction MUST be stored as one PostgreSQL record.
- **FR-004**: Import MUST support files with more than 1 million records.
- **FR-005**: Sample columns are `date`, `content`, `amount`, and `type`.
- **FR-006**: Import MUST require a JWT issued by the login API in `specs/003-jwt-authorization`.
- **FR-007**: A fresh start, including a new Docker volume or image, MUST create the `transactions` table.
- **FR-008**: Schema setup MUST NOT insert sample or test transaction rows. Transaction data MUST be created by import or by tests.

### Key Entities

- **Transaction**: date, content, amount, type, plus import metadata.
- **ImportSession**: public `import_id`, file name, status, processed count, failed count. Session APIs are specified in `specs/004-import-session-management`.

## Success Criteria

- **SC-001**: Sample CSV import persists every valid row.
- **SC-002**: Memory stays bounded while importing a large file.
- **SC-003**: README contains full CURL commands for the implemented APIs.
- **SC-004**: After a fresh start, the `transactions` table exists and is empty until import or tests write rows.

## Assumptions

- Frontend is out of scope.
- Amount values such as `+100.000` and `-50.000` are stored without losing the original sign and scale.
- Date format in the sample is `DD/MM/YYYY HH:mm:ss`.
