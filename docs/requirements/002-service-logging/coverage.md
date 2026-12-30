# Coverage: Service Logging

**Coverage ID**: `002-service-logging`
**Source file**: `docs/requirements/002-service-logging/request.md`
**Received**: 2026-12-30
**Project state when received**: after `specs/005-file-storage`
**Insert after**: `specs/005-file-storage`
**Creates specs**: `specs/006-service-logging`
**Implementation order**: `006`
**Status**: Complete

## Why this intake exists

During manual testing, neither service printed any activity after startup. This request adds runtime logs so operators can see requests, import progress, and persistence.

## Requirement mapping

| Requirement from source file | Spec | Starts after | Order in this intake |
|------------------------------|------|--------------|----------------------|
| Add logs to both services to show that they are running | `specs/006-service-logging` | `specs/005-file-storage` | 1 |

## Out of scope for this source file

- Centralized log storage, metrics, or tracing
- Changes to API contracts

## Notes

- This coverage belongs only to **Source file**.
- Do not mix requirements from another PDF or ticket into this file.
- New work that arrives later gets a new coverage ID, a received date, and an insert-after point.
