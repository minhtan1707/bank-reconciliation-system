# Implementation Plan: Import Session Management

**Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Accept the upload, persist an import session, return `import_id` immediately, and process inserts in the background. Keep session APIs stable so a later broker or cron worker can replace the in-process job.

## Technical Context

**Language/Version**: TypeScript / Node.js 22+
**Primary Dependencies**: NestJS 12, TypeORM, PostgreSQL
**Storage**: PostgreSQL `import_sessions` table plus file storage from `specs/005-file-storage`
**Testing**: Jest
**Target Platform**: Local Docker Compose
**Project Type**: Backend web services
**Performance Goals**: Accept request quickly; process 1M+ rows in background
**Constraints**: Stable public API, JWT required, snake_case JSON
**Scale/Scope**: Bonus scaling task on top of assignment import

## Constitution Check

- [x] Spec exists
- [x] Public API stays on import-service
- [x] Persistence stays on transaction-service
- [x] 1M+ row constraint still requires streaming in the worker
- [ ] README CURL updated after implementation

## Project Structure

```text
apps/import-service/src/import-session/
apps/import-service/src/import/
```

**Structure Decision**: Session create/status stay in import-service. Background worker reads the saved file and posts batches to transaction-service.

## Approach

1. Validate JWT and receive the multipart file.
2. Save the file through the file-storage feature.
3. Insert an `import_sessions` row with status `accepted`.
4. Return `import_id` immediately.
5. Start background work for that `import_id`.
6. Worker streams, validates, and posts batches.
7. Worker updates session counts and final status.
8. Client polls `GET /api/v1/imports/{import_id}`.
9. On batch failure, retry the same batch with idempotent inserts.
10. On service restart, reload `accepted` or `processing` sessions and continue from the saved file.

## Later scaling path

Keep steps 1-4 and 8 unchanged. Replace only step 5-7:

- in-process worker now
- cron job later for slow reconciliation
- Kafka or pub/sub later for multi-worker processing

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| Session table + background worker | 1M+ row import cannot block the HTTP request | Waiting for full insert makes the client API fragile when processing gets slower |
