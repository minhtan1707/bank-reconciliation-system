# Feature Specification: File Storage

**Created**: 2026-12-28
**Status**: Specified
**Priority**: Bonus, supports import session management
**Input**: Save uploaded import files through a separate storage feature so local disk can later be replaced by AWS S3 or Google Cloud Storage.
**Coverage ID**: `001-assignment-be`
**Source file**: `Assignment - BE.pdf`
**Insert after**: `004-import-session-management`

## User Scenarios & Testing

### User Story 1 - Save an uploaded import file (Priority: P1)

When an import is accepted, the system stores the uploaded Excel/CSV through a storage feature and keeps only a storage key on the import session.

**Why this priority**: Background processing needs the original file after the HTTP upload stream ends.

**Independent Test**: Save `samples/transactions.csv` and read it back through the same storage feature.

**Acceptance Scenarios**:

1. **Given** an uploaded file, **When** storage saves it, **Then** the feature returns a storage key.
2. **Given** that storage key, **When** the worker opens the file, **Then** it can stream the original bytes.

### User Story 2 - Swap storage backend later (Priority: P2)

Import and session logic call the storage feature. They do not depend on local disk paths, S3, or Google Cloud Storage directly.

**Acceptance Scenarios**:

1. **Given** the local disk adapter, **When** import saves and reads a file, **Then** session and worker code stay unchanged.
2. **Given** a later S3 or GCS adapter, **When** the same save/open operations are used, **Then** public import APIs stay unchanged.

### Edge Cases

- Save fails before the accept response
- Worker cannot open a missing storage key
- Partial write of a large file

## Requirements

- **FR-001**: File save and open MUST live in a separate storage feature.
- **FR-002**: Import session code MUST depend on the storage feature, not on a concrete disk, S3, or GCS SDK.
- **FR-003**: The first adapter MUST store files on local disk for local run.
- **FR-004**: Session records MUST store a storage key, not a vendor-specific URL as the only identifier.
- **FR-005**: A later adapter MAY use AWS S3 or Google Cloud Storage without changing public import APIs.
- **FR-006**: File storage MUST NOT require a SQL table of its own. Session metadata stays on `import_sessions` from `specs/004-import-session-management`.
- **FR-007**: A fresh start MUST create the local storage directory used by the first adapter. Schema setup MUST NOT insert sample files or test storage rows.

### Key Entities

- **StoredFile**: storage key, original file name, content stream.

## Success Criteria

- **SC-001**: Import can save and reopen a file through the storage feature.
- **SC-002**: Replacing local disk with S3 or GCS does not require changing session or status APIs.
- **SC-003**: After a fresh start, the local storage directory exists and contains no sample upload files.

## Assumptions

- Local disk is enough for the assignment.
- S3 and GCS adapters are later work, not part of the first implementation.
- The database stores session metadata and the storage key. The file bytes stay in the storage backend.
