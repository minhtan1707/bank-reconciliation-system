# Coverage: Bank ABC assignment

**Coverage ID**: `001-assignment-be`
**Source file**: `Assignment - BE.pdf`
**Readable extract**: `docs/assignment-requirements.md`
**Received**: 2026-12-28
**Project state when received**: empty workspace
**Insert after**: start of project
**Creates specs**: `000-workspace-setup`, `001-transaction-import`, `002-inter-service-communication`, `003-jwt-authorization`, `004-import-session-management`, `005-file-storage`
**Implementation order**: `000` -> `001` -> `002` -> `003` -> `004` -> `005`
**Status**: In progress

## Why this intake exists

This coverage belongs only to `Assignment - BE.pdf`. It maps that brief to the first spec folders. Later requirement files get their own coverage ID.

## Requirement mapping

| Requirement from source file | Spec | Starts after | Order in this intake |
|------------------------------|------|--------------|----------------------|
| Local NestJS, Docker, and spec workspace | `specs/000-workspace-setup` | start of project | 1 |
| HTTP import of Excel/CSV transactions, one DB record per row, 1M+ rows | `specs/001-transaction-import` | `000-workspace-setup` | 2 |
| At least two backend services and inter-service communication | `specs/002-inter-service-communication` | `001-transaction-import` | 3 |
| Optional client authorization, implemented as JWT | `specs/003-jwt-authorization` | `002-inter-service-communication` | 4 |
| Async import session, `import_id`, retry and restart recovery | `specs/004-import-session-management` | `003-jwt-authorization` | 5 |
| File storage abstraction for later S3/GCS | `specs/005-file-storage` | `004-import-session-management` | 6 |
| Fresh start creates required SQL tables | constitution and specs `001`, `003`, `004` | same specs as the tables | with those specs |
| Diagrams and README | `docs/diagrams/`, `README.md` | with the related specs | with those specs |

## Current status

| Spec | Status |
|------|--------|
| `000-workspace-setup` | Complete |
| `001-transaction-import` | Specified, not implemented |
| `002-inter-service-communication` | Partially scaffolded |
| `003-jwt-authorization` | In progress: T001 complete |
| `004-import-session-management` | Specified, not implemented |
| `005-file-storage` | Specified, not implemented |

## Out of scope for this source file

- Frontend application
- Bank statement matching or settlement beyond importing raw transactions
- Kafka, pub/sub, S3, and GCS in the first implementation

## Notes

- Implementation follows the numbered spec order unless a later coverage file sets a different insert-after point.
- `003` T001 was started early. Remaining work still follows `001` -> `002` -> `003` unless you choose otherwise.
